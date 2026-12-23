<?php
/**
 * Aurum release build - by Beyondchat Team
 *
 *   php build.php
 *
 * 1. Refreshes the ?hash= cache-busters in theme/stylesheet.css from each sheet's
 *    contents, so browsers fetch the new CSS after an upgrade.
 * 2. Writes dist/aurum-phpbb-style-<style_version>.zip with aurum/ at the top, as phpBB.com requires.
 */

$root  = __DIR__;
$style = $root . '/styles/aurum';

$cfg = file_get_contents($style . '/style.cfg');
if (!preg_match('/^style_version\s*=\s*(\S+)/m', $cfg, $m))
{
	fwrite(STDERR, "style_version not found in style.cfg\n");
	exit(1);
}
$version = $m[1];

// 1. cache-busting hashes
$sheet_file = $style . '/theme/stylesheet.css';
$sheet = file_get_contents($sheet_file);
$sheet = preg_replace_callback('/@import url\("([a-z0-9_.-]+\.css)\?hash=[0-9a-f]+"\);/', function ($match) use ($style)
{
	$file = $style . '/theme/' . $match[1];
	if (!is_file($file))
	{
		fwrite(STDERR, "missing {$match[1]}\n");
		exit(1);
	}
	return '@import url("' . $match[1] . '?hash=' . substr(md5_file($file), 0, 8) . '");';
}, $sheet);
$sheet = preg_replace('/(Version:\s+)\S+( for phpBB )\S+/', '${1}' . $version . '${2}' . (preg_match('/^phpbb_version\s*=\s*(\S+)/m', $cfg, $p) ? $p[1] : '3.3'), $sheet);
file_put_contents($sheet_file, $sheet);

// 2. zip
if (!class_exists('ZipArchive'))
{
	fwrite(STDERR, "PHP zip extension is required\n");
	exit(1);
}
@mkdir($root . '/dist');
$zip_file = $root . '/dist/aurum-phpbb-style-' . $version . '.zip';
@unlink($zip_file);
$zip = new ZipArchive();
if ($zip->open($zip_file, ZipArchive::CREATE) !== true)
{
	fwrite(STDERR, "cannot create $zip_file\n");
	exit(1);
}
$files = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($style, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::SELF_FIRST);
$count = 0;
foreach ($files as $file)
{
	$relative = 'aurum/' . str_replace('\\', '/', substr($file->getPathname(), strlen($style) + 1));
	if ($file->isDir())
	{
		$zip->addEmptyDir($relative);
	}
	else
	{
		$zip->addFile($file->getPathname(), $relative);
		$count++;
	}
}
$zip->close();
echo "Built $zip_file ($count files)\n";
