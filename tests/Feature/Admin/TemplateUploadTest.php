<?php

use App\Models\Category;
use App\Models\Template;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;

/** @param array<string, string> $files */
function templateZip(array $files, array $symlinks = []): UploadedFile
{
    $path = tempnam(sys_get_temp_dir(), 'tpl').'.zip';
    $zip = new ZipArchive;
    $zip->open($path, ZipArchive::CREATE);
    foreach ($files as $name => $content) {
        $zip->addFromString($name, $content);
    }
    foreach ($symlinks as $name => $target) {
        $zip->addFromString($name, $target);
        $zip->setExternalAttributesName($name, ZipArchive::OPSYS_UNIX, (0120777 << 16));
    }
    $zip->close();

    return new UploadedFile($path, 'demo.zip', 'application/zip', null, true);
}

function validTemplateFiles(): array
{
    return ['index.html' => '<h1>Firma Hukum Fiktif</h1>', 'style.css' => 'h1{color:red}', 'gambar/logo.svg' => '<svg/>'];
}

function storeTemplate(UploadedFile $zip): TestResponse
{
    return test()->post(route('admin.templates.store'), [
        'name' => 'Law Firm 01',
        'slug' => 'lawfirm-01',
        'category_id' => Category::factory()->create()->id,
        'is_visible' => true,
        'preview' => UploadedFile::fake()->image('preview.jpg', 1200, 750)->size(150),
        'demo' => $zip,
    ]);
}

function demoBody(string $path = 'index.html'): string
{
    $response = test()->get(route('demo.show', ['lawfirm-01', $path]))->assertOk();

    return $response->baseResponse->getFile()->getContent();
}

beforeEach(function () {
    Storage::fake('local');
    Storage::fake('public');
    $this->actingAs(User::factory()->withTwoFactor()->create());
});

test('a valid zip is extracted and served as the demo', function () {
    storeTemplate(templateZip(validTemplateFiles()))->assertRedirect()->assertSessionHasNoErrors();

    $this->get(route('demo.show', ['template' => 'lawfirm-01']))->assertRedirect(route('demo.show', ['lawfirm-01', 'index.html']));
    expect(demoBody())->toContain('Firma Hukum Fiktif');
    $this->get(route('demo.show', ['template' => 'lawfirm-01', 'path' => 'style.css']))
        ->assertOk()
        ->assertHeader('Content-Type', 'text/css; charset=utf-8')
        ->assertHeader('Cache-Control', 'no-cache, public')
        ->assertHeaderMissing('Set-Cookie');

    $lastModified = $this->get(route('demo.show', ['lawfirm-01', 'style.css']))->headers->get('Last-Modified');
    expect($lastModified)->not->toBeNull();
    $this->get(route('demo.show', ['lawfirm-01', 'style.css']), ['If-Modified-Since' => $lastModified])->assertStatus(304);
});

test('a zip wrapped in a single folder is unwrapped', function () {
    $files = collect(validTemplateFiles())->mapWithKeys(fn ($v, $k) => ["lawfirm-01/$k" => $v])->all();

    storeTemplate(templateZip($files))->assertSessionHasNoErrors();

    $this->get(route('demo.show', ['template' => 'lawfirm-01']))->assertRedirect(route('demo.show', ['lawfirm-01', 'index.html']));
    expect(demoBody())->toContain('Firma Hukum Fiktif');
});

test('dangerous zips are rejected', function (array $files, array $symlinks = []) {
    storeTemplate(templateZip($files, $symlinks))->assertSessionHasErrors('demo');

    expect(Template::count())->toBe(0)
        ->and(Storage::disk('local')->allFiles())->toBe([]);
})->with([
    'php file' => [[...validTemplateFiles(), 'shell.php' => '<?php system($_GET["c"]);']],
    'php disguised extension' => [[...validTemplateFiles(), 'x.phtml' => '<?php']],
    'htaccess' => [[...validTemplateFiles(), '.htaccess' => 'AddType application/x-httpd-php .html']],
    'path traversal' => [[...validTemplateFiles(), '../../evil.html' => 'x']],
    'absolute path' => [[...validTemplateFiles(), '/etc/evil.html' => 'x']],
    'missing index.html' => [['style.css' => 'x']],
    'symlink' => [validTemplateFiles(), ['gambar/link.jpg' => '/etc/passwd']],
]);

test('demo route never leaves the template folder', function () {
    storeTemplate(templateZip(validTemplateFiles()));

    $this->get(route('demo.show', ['template' => 'lawfirm-01', 'path' => '../../../.env']))->assertNotFound();
    $this->get(route('demo.show', ['template' => 'lawfirm-01', 'path' => 'tidak-ada.html']))->assertNotFound();
});

test('uploading a new zip replaces the old demo', function () {
    storeTemplate(templateZip(validTemplateFiles()));
    $template = Template::sole();

    $this->post(route('admin.templates.update', $template), [
        '_method' => 'put',
        'name' => $template->name,
        'slug' => $template->slug,
        'category_id' => $template->category_id,
        'is_visible' => true,
        'demo' => templateZip(['index.html' => '<h1>Versi Baru</h1>', 'style.css' => '']),
    ])->assertSessionHasNoErrors();

    $this->get(route('demo.show', ['template' => 'lawfirm-01']))->assertRedirect(route('demo.show', ['lawfirm-01', 'index.html']));
    expect(demoBody())->toContain('Versi Baru');
    expect(Storage::disk('local')->directories('demos'))->toHaveCount(1);
});

test('preview is stored as webp at most 800px wide', function () {
    storeTemplate(templateZip(validTemplateFiles()))->assertSessionHasNoErrors();

    $path = Template::sole()->preview_path;
    expect($path)->toEndWith('.webp');
    expect(getimagesizefromstring(Storage::disk('public')->get($path)))->toMatchArray([0 => 800, 1 => 500, 'mime' => 'image/webp']);
});

test('existing jpg previews are converted to webp', function () {
    storeTemplate(templateZip(validTemplateFiles()));
    $template = Template::sole();
    Storage::disk('public')->delete($template->preview_path);
    Storage::disk('public')->put('templates/lama.jpg', UploadedFile::fake()->image('lama.jpg', 1200, 750)->get());
    $template->update(['preview_path' => 'templates/lama.jpg']);

    $this->artisan('templates:optimize-previews')->assertSuccessful();

    expect($template->fresh()->preview_path)->toEndWith('.webp');
    Storage::disk('public')->assertMissing('templates/lama.jpg');
    expect(Storage::disk('public')->allFiles('templates'))->toHaveCount(1);
});
