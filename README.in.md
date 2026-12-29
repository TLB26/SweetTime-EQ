<div align="center">
  <a href="https://sweettime.site">
    <img src="logo.png" alt="Sweet Time EQ logo" width="128">
  </a>

  <h1>Sweet Time EQ</h1>

  <a href="https://sweettime.site">
    <img src="https://img.shields.io/badge/Open-sweettime.site-8ecae6?style=for-the-badge" alt="Open sweettime.site">
  </a>
  <a href="README.ptbr.md">
    <img src="https://img.shields.io/badge/Ler em-Português-8ecae6?style=for-the-badge" alt="Ler em português">
  </a>
</div>

Sweet Time is an equalizer that's a bit smarter than the rest, with an interface inspired by the visual aesthetic of Porter Robinson's album *Nurture*.

> Version 1.0F.

## Main features

- **Filters:** up to 15 filters (Peaking, Low Shelf and High Shelf — because you don't need more than that), direct editing on the graph, parametric table, automatic preamp, quick bypass, and import/export as `filters.txt`.
- **Curves and targets:** includes JM-1 (with adjustable tilt and bass shelf), Natural, V-Shaped, Basshead, Energetic, Musical, Etymotic, Harman Over-Ear, DF 5128, and the amazing Creator's Choice for the GK Kunten, plus custom curves and the option to use any headphone in the database as a target.
- **Catalog and compatibility:** over 10,000 models (IEMs, over-ears, earbuds, and TWS) with automatic detection of the measurement system (IEC 711 / GRAS RA0045, B&K 5128 / 4620, HEAD HMS II.3, SBAF...), applying and adapting the right target to each one.
- **Playback and integration:** local playback with real-time EQ, WAV export, a Windows app (via Equalizer APO, equalizing the whole system's audio), and a browser extension (Opera, Chrome, Brave, Firefox) with an exception list and anti-clipping protection.

## Credits and sources

- **Engine:** [squiglink/lab](https://github.com/squiglink/lab) and [AutoEq](https://github.com/jaakkopasanen/AutoEq).
- **Technical references:** [Headphones.com (JM-1)](https://forum.headphones.com/t/understanding-the-headphones-com-iem-measurements/23607), [RTINGS (Changelogs 2.1)](https://www.rtings.com/headphones/tests/changelogs/2-1), [Acoustic Today (Spring 2022)](https://acousticstoday.org/issues/2022AT/Spring2022/files/basic-html/page63.html), and [Etymotic ER4SR](https://etymotic.com/product/er4sr-earphones).
- **Measurement databases:** Auriculares Argentina, SBAF, Rtings, Innerfidelity, Legacy, [AutoEq](https://github.com/jaakkopasanen/AutoEq), and community measurements.
- **Visual direction:** inspired by Porter Robinson's *Nurture*.
- **Special thanks:** Leonardo Drummond, owner of the [MindTheHeadphone](https://www.youtube.com/mindtheheadphone) channel — initial inspiration thanks to Kuba's EQ.

## How it works

It measures the headphone's response at 240 points, compares it with the chosen target curve, and calculates the difference between the two. Based on that difference, the engine builds a bass shelf, a treble shelf, and peaking filters where the error is largest. It adjusts frequency, gain, and Q for all filters together, by least squares using the [Levenberg-Marquardt Algorithm](https://en.wikipedia.org/wiki/Levenberg–Marquardt_algorithm). Large gains are penalized, so one filter doesn't cancel another out.

It's an in-house engine, about 60 lines long. From AutoEq (the initial engine) come mainly the measurements and the targets.

### Why the correction isn't total

- It only corrects part of the difference between the measurement and the target.
- It holds back peaks more than dips: peaks tend to bother more, and filling in dips wastes headroom unnecessarily.
- Above 6 kHz it corrects less, because measurements vary a lot from unit to unit in that range — the main reason the AutoEq engine can sound off.
- The requested gain is capped at 6 dB.
- The preamp follows the largest gain used, which avoids distortion; less boost means less volume loss.

### Limitations

- The measured unit may differ from yours. On top of that, fit and [each person's own ear mainly change the treble](https://youtu.be/fwRmm7MDPiU?si=2Mrzy_5Pup8XT408).
- EQ doesn't eliminate distortion or create bass the driver can't deliver.
- How strong the correction is is a design choice, not a number taken from a study — the goal is to bring any cataloged headphone to your taste, in a modular way.
- The tuning was checked by ear, on a limited number of headphones and speakers — there's no guarantee your $0.50 headphone will sound better.
