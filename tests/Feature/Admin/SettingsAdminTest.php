<?php

use App\Data\OrderData;
use App\Mail\NewOrderMail;
use App\Models\Category;
use App\Models\Faq;
use App\Models\Setting;
use App\Models\User;
use App\Services\OrderService;
use Illuminate\Support\Facades\Mail;

beforeEach(function () {
    $this->actingAs(User::factory()->withTwoFactor()->create());
});

test('admin settings change the public contact and notification email', function () {
    $this->put(route('admin.settings.update'), [
        'whatsapp' => '0811-2222-3333',
        'notification_email' => 'order@moordencreative.com',
        'contact_email' => 'halo@moordencreative.com',
        'hours' => 'Senin–Jumat, 09.00–17.00 WIB',
        'address' => 'Jl. Merdeka No. 1, Bandung',
    ])->assertSessionHasNoErrors();

    $this->get('/faq')->assertInertia(fn ($page) => $page
        ->where('contact.whatsapp', '6281122223333')
        ->where('contact.email', 'halo@moordencreative.com')
        ->where('contact.hours', 'Senin–Jumat, 09.00–17.00 WIB')
        ->where('contact.address', 'Jl. Merdeka No. 1, Bandung')
    );

    Mail::fake();
    app(OrderService::class)->create(new OrderData(
        'A', '6281', 'a@example.com', 'B', Category::factory()->create()->id, null, null, 'p', 'g', ['Beranda'], null, null, null, null, null, null,
    ));
    Mail::assertSent(NewOrderMail::class, fn ($mail) => $mail->hasTo('order@moordencreative.com'));
});

test('settings are validated', function () {
    $this->put(route('admin.settings.update'), ['whatsapp' => 'abc', 'notification_email' => 'bukan'])
        ->assertSessionHasErrors(['whatsapp', 'notification_email']);
});

test('admin can add, edit and delete faqs', function () {
    $this->post(route('admin.faqs.store'), ['question' => 'Berapa lama?', 'answer' => '7 hari kerja.', 'sort_order' => 1])->assertSessionHasNoErrors();
    $faq = Faq::sole();

    $this->put(route('admin.faqs.update', $faq), ['question' => 'Berapa lama pengerjaan?', 'answer' => 'Sesuai paket.', 'sort_order' => 2])->assertSessionHasNoErrors();
    expect($faq->fresh()->question)->toBe('Berapa lama pengerjaan?');

    $this->delete(route('admin.faqs.destroy', $faq))->assertSessionHasNoErrors();
    expect(Faq::count())->toBe(0);
});

test('order and settings pages require two factor', function (string $route) {
    $this->actingAs(User::factory()->create());

    $this->get(route($route))->assertRedirect(route('two-factor.setup'));
})->with(['admin.orders.index', 'admin.settings.edit']);

test('contact settings migration replaces placeholders but keeps real values', function () {
    Setting::updateOrCreate(['key' => 'whatsapp'], ['value' => '6280000000000']);
    Setting::updateOrCreate(['key' => 'contact_email'], ['value' => 'cs@contoh.id']);

    (require database_path('migrations/2026_12_29_000001_fill_contact_settings.php'))->up();

    expect(Setting::pluck('value', 'key')->all())
        ->toMatchArray([
            'whatsapp' => '6285172172808',
            'contact_email' => 'cs@contoh.id',
            'address' => 'Simpang Peut, Kec. Kuala, Kab. Nagan Raya, Aceh',
        ]);
});
test('hours setting migration replaces the sample value but keeps real hours', function (string $current, string $expected) {
    Setting::updateOrCreate(['key' => 'hours'], ['value' => $current]);

    (require database_path('migrations/2026_12_29_000002_fill_hours_setting.php'))->up();

    expect(Setting::find('hours')->value)->toBe($expected);
})->with([
    ['Senin–Jumat, 09.00–17.00 WIB (contoh)', 'Senin–Jumat, 09.00–17.00 WIB'],
    ['Setiap hari, 08.00–20.00 WIB', 'Setiap hari, 08.00–20.00 WIB'],
]);
