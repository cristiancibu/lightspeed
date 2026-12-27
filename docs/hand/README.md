# The hand on the home page

The hand that holds the phone on the home page is a model of a real one. `docs/hand.ts` draws it and moves its thumb.
This folder is how the model was made, so that it can be made again or changed.

## Where it comes from

The body, its bones and its skin are [MakeHuman](http://www.makehumancommunity.org)'s, made with MPFB, MakeHuman's
add-on for Blender. MakeHuman's own assets, and what MPFB makes from them, are in the public domain
([CC0](https://creativecommons.org/publicdomain/zero/1.0/)): nothing is owed for using them, and `docs/hand.bin` and
`docs/hand.webp` can be used as freely as the rest of this project. MPFB itself is under the GPL. It is only used as a
tool here, and none of it is in this repository.

## What is here

- `build.py` makes a person with MakeHuman's standard bones and the skin "young caucasian male".
- `cut.py` keeps the right hand and forearm.
- `lib.py` describes the grip: 25 numbers that place the wrist and bend the fingers, and how good a grip is for a phone
  of the home page's size (fingertips hooked over the left edge, palm and wrist under and behind the phone, nothing
  through it).
- `fit.py` looks for the best grip and writes it to `grip.json`. The one there is the one in use.
- `export.py` puts the hand in that grip and writes its points, with what the page needs for each: the weights of the
  thumb's three bones, how much sky it sees, and where the nails are.
- `pack.ts` puts the result where the page takes it from: `docs/hand.bin` and `docs/hand.webp`.

Only the thumb moves on the page. The rest of the grip is fixed in the model.

## Making it again

You need Blender 5.2 with the MPFB extension (from extensions.blender.org), MakeHuman's "system assets" pack unpacked
somewhere (from the MakeHuman community's downloads), Bun, and `cwebp`.

```sh
export HAND_WORK=/tmp/hand                     # any empty folder
export MAKEHUMAN_ASSETS=/path/to/the/assets    # the folder that has skins/ in it
blender -b --python docs/hand/build.py
blender -b $HAND_WORK/human.blend --python docs/hand/cut.py
blender -b $HAND_WORK/hand.blend --python docs/hand/fit.py      # only to look for a new grip: it takes a few minutes
blender -b $HAND_WORK/hand.blend --python docs/hand/export.py
bun docs/hand/pack.ts
```

Without `fit.py` this gives the same two files, byte for byte.
