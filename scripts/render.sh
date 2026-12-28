#!/bin/sh
# Optional. Run from the project root with ImageMagick 7 and cwebp installed.
set -eu
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

node scripts/weave.mjs "$tmp"
for layer in core plugins ai; do
  node scripts/weave.mjs "$tmp" "$layer"
  magick -size 1600x1312 -depth 8 "rgba:$tmp/solo-$layer.rgba" -resize 800 "$tmp/resized.png"
  cwebp -quiet -q 87 -m 6 "$tmp/resized.png" -o "public/solo-$layer.webp"
  if [ "$layer" = core ]; then
    # Back the visible warp with its entire silhouette while the weft travels in.
    magick -size 1600x1312 -depth 8 "rgba:$tmp/solo-core.rgba" -resize 3200 \
      -size 3200x2624 -depth 8 "rgba:$tmp/core.rgba" -compose Over -composite \
      -depth 8 "rgba:$tmp/backed.rgba"
    mv "$tmp/backed.rgba" "$tmp/core.rgba"
  fi
  for width in 800 1600; do
    magick -size 3200x2624 -depth 8 "rgba:$tmp/$layer.rgba" -resize "$width" "$tmp/resized.png"
    cwebp -quiet -q 88 -m 6 "$tmp/resized.png" -o "public/$layer-$width.webp"
  done
done

node scripts/selvedge.mjs | magick -size 5760x1000 -depth 8 rgba:- "$tmp/ribbon.png"
for width in 1440 2880; do
  magick "$tmp/ribbon.png" -resize "$width" "$tmp/resized.png"
  # Preserve the thin orange yarn against indigo during chroma subsampling.
  cwebp -quiet -sharp_yuv -q 82 -m 6 "$tmp/resized.png" -o "public/selvedge-$width.webp"
done
