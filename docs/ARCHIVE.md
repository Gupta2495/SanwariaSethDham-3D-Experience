# Sanwaliya Seth project archive

The public site uses web/ and cloudflare/. These supporting files are separate from the deployment.

- artwork/model/ contains the Blender scenes, GLBs, model generators and geometry. The interactive scene adds further changes in web/.
- artwork/renders/ and artwork/reference/ hold development renders, studies and layout references. They span several iterations. Do not infer surveyed measurements from them.
- docs/review/ contains the campus drawing PDF, PNG set, offline annotation tool, maps comparison and the earlier flight planning sheet.
- production/cine/ contains the GPU camera-path recorder used for the December 2026 Pandora Box episode.
- tools/review/ contains historical local review scripts and test fixtures. Some use temporary paths, example hosts or test doubles. Check paths before running.
- production/flight/ contains the original camera track, renderer, sound generator and build scripts. The separate experimental/ directory contains unfinished high-resolution renderer and motion work. No finished high-resolution video was produced here.

## Restore the original portrait MP4

The 36-second local MP4 was split into three binary parts to fit the GitHub connector upload limit. From the repository root run

```sh
cat production/flight/master/master.part0[012] > Sanwaliya-Seth-9x16.mp4
shasum -a 256 Sanwaliya-Seth-9x16.mp4
```

Expected SHA-256 is `a42796065614ebcafe0d67c7036ee28b3dad601ec28ac8cfd671a1ee094d0558`. This is the 720 × 1280, 24 fps original export. The smaller website encode is web/darshan.mp4.

The gallery mural sheet's original 1254 × 1254 PNG is `artwork/reference/krishna-murals-original.png`. The site serves a visually identical JPEG, `web/krishna.jpg`.
