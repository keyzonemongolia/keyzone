<?php

namespace App\Traits;

use Illuminate\Support\Str;

trait ImageUpload
{
    public function imageUploadTrait($query, $old = null, $newExt = false): string // Taking input image as parameter
    {

        $allowExt = ['jpeg', 'png', 'jpg', 'gif', 'svg',  'webp'];
        if ($newExt) {
            $allowExt[] = $newExt;
        }

        $ext = strtolower($query->getClientOriginalExtension());

        abort_if($query->getSize() > 1073741824, 403, __('Max file size: 1GB'));
        abort_if(! in_array($ext, $allowExt), 403, __('Only allow : jpeg, png, jpg, gif, svg'));
        abort_if(! $query->isValid(), 403, __('Invalid file'));

        if ($old != null) {
            self::delete($old);
        }
        $image_name = Str::random(20);
        $image_full_name = $image_name.'.'.$ext;
        $upload_path = 'assets/global/images/';
        $image_url = $upload_path.$image_full_name;

        // Path traversal protection
        $realUpload = realpath($upload_path) ?: $upload_path;
        $finalPath = $realUpload . '/' . $image_full_name;
        abort_if(str_contains($image_full_name, '..'), 403, __('Invalid filename'));
        abort_if(str_contains($image_full_name, '/'), 403, __('Invalid filename'));

        $success = $query->move($upload_path, $image_full_name);

        return str_replace('assets/', '', $image_url); // Just return image
    }

    protected function delete($path)
    {
        if (file_exists('assets/'.$path)) {
            @unlink('assets/'.$path);
        }
    }
}
