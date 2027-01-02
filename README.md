# Ribbon Row

A dressing-up game for children. Style the people who live on the street, then take them to the fashion show, the sleepover room or the café.

**Play:** https://jmitchell238.github.io/ribbon-row/

Free, with no ads, purchases, accounts or data collection. Everything a child makes stays on their own device. It works offline after the first visit. The packs in the gift shop are free and only pretend to be bought.

## Work on it

There is no build step. Serve this folder with any static server and open it:

```bash
npx --yes http-server -p 8123 -c-1
```

- `js/art/` the drawings. `rig.js` has the body measurements that every piece follows, so one drawing fits a child, a teen and an adult
- `js/catalog.js` what is on the shelves, the colours and the people on the street
- `js/app.js` the screens, `js/scene.js` playing in a place, `js/gifts.js` the gift shop
- `js/paintbox.js` the shared drawing tools, `js/town.js` the map, `js/walls.js` the rooms, `js/shops.js` the street and the shop interiors, `js/world.js` the furniture and things, `js/backdrops.js` the photo backdrops
- `js/store.js` saves, kept on the device
- `js/music.js` the songs and where they play, `js/sound.js` the small sounds. `tools/songs/make-songs.py` cuts a downloaded song into a loop
- `tools/sheet.html` every piece on three people. Add `?pack=clover` for one pack
- `tools/cover.html` the pictures for the Arcade Hub
- `tools/webkit-check/` runs the game in Safari's engine and takes pictures

### Add a holiday pack

1. Copy `js/packs/clover.js` to a new file and give it its own `id`, wrapping, pieces and colours. The notes at the top of `js/packs.js` list what a pack can hold.
2. Add the file name to `PACKS` in `js/packs.js` and in `sw.js`.
3. Raise the version in `js/config.js` and `sw.js`. Keep the two the same.

## Credits

The music is by Kevin MacLeod (incompetech.com), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [CREDITS.md](CREDITS.md) lists each song. All pictures, names and small sounds are original. The lettering is Grandstander, under the SIL Open Font License (`fonts/OFL.txt`).
