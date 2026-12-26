<?php

use App\Models\Client;
use App\Models\User;
use App\Models\Website;
use Illuminate\Http\UploadedFile;

beforeEach(function () {
    $this->actingAs(User::factory()->withTwoFactor()->create());
});

function clientCsv(string $content): UploadedFile
{
    return UploadedFile::fake()->createWithContent('klien.csv', $content);
}

test('admin can add a client with a website manually', function () {
    $this->post(route('admin.clients.store'), [
        'name' => 'Sekolah Harapan',
        'email' => 'tu@harapan.sch.id',
        'whatsapp' => '0812 1111 2222',
    ])->assertSessionHasNoErrors();
    $client = Client::sole();
    expect($client->whatsapp)->toBe('6281211112222');

    $this->post(route('admin.clients.websites.store', $client), [
        'domain' => 'harapan.sch.id',
        'package' => 'Paket Dasar',
        'domain_expires_at' => '2027-03-01',
        'hosting_expires_at' => '2027-03-15',
    ])->assertSessionHasNoErrors();

    expect($client->websites()->sole()->hosting_expires_at->toDateString())->toBe('2027-03-15');
});

test('csv import saves valid rows and reports the invalid ones by line', function () {
    $csv = <<<'CSV'
    nama,email,whatsapp,domain,paket,tanggal_habis
    CV Pipa Jaya,info@pipajaya.com,081234567890,pipajaya.com,Dasar,2027-02-01
    ,kosong@example.com,0811,kosong.com,Dasar,2027-02-01
    Firma Adil,bukan-email,0812,adil.co.id,Lengkap,2027-02-01
    Yayasan Peduli,peduli@example.org,0813 2222 3333,peduli.or.id,Lengkap,15/03/2027
    LSM Hijau,hijau@example.org,0814,hijau.or.id,Dasar,31-13-2027
    Duplikat,dup@example.com,0815,pipajaya.com,Dasar,2027-02-01
    CSV;

    $this->post(route('admin.clients.import'), ['file' => clientCsv($csv)])
        ->assertRedirect()
        ->assertSessionHas('import', fn ($report) => $report['imported'] === 2
            && collect($report['errors'])->pluck('line')->all() === [3, 4, 6, 7]);

    expect(Client::pluck('name')->sort()->values()->all())->toBe(['CV Pipa Jaya', 'Yayasan Peduli'])
        ->and(Website::where('domain', 'peduli.or.id')->value('domain_expires_at')->toDateString())->toBe('2027-03-15');
});

test('csv import rejects a file without the required columns', function () {
    $this->post(route('admin.clients.import'), ['file' => clientCsv("name,mail\nA,b@c.d\n")])
        ->assertSessionHasErrors('file');

    expect(Client::count())->toBe(0);
});

test('client pages require two factor', function () {
    $this->actingAs(User::factory()->create());

    $this->get(route('admin.clients.index'))->assertRedirect(route('two-factor.setup'));
});
