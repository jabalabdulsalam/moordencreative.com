<?php

namespace App\Services;

use App\Data\PackageData;
use App\Models\Order;
use App\Models\Package;
use Illuminate\Validation\ValidationException;

class PackageService
{
    public function create(PackageData $data): Package
    {
        return Package::create($data->attributes());
    }

    public function update(Package $package, PackageData $data): Package
    {
        $package->update($data->attributes());

        return $package;
    }

    public function delete(Package $package): void
    {
        if (Order::where('package_id', $package->id)->exists()) {
            throw ValidationException::withMessages(['package' => 'Paket sudah dipakai pesanan. Sembunyikan saja.']);
        }

        $package->delete();
    }
}
