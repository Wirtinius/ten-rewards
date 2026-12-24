# Ten rewards, one rush hour

**Play it: [bikes.alenserikbayev.com](https://bikes.alenserikbayev.com)**

![Six bike racks by the trains in Hoboken at 8:27, three of them full](public/img/preview.jpg)

On a weekday morning people in Jersey City and Hoboken ride shared bikes to the trains. The docks there fill
up, and many other stations run out of bikes. This page replays a real morning, a real evening and a real
Saturday afternoon. You have ten rewards. Each of them asks one rider to stop at another station nearby, and
the page shows what changes.

Below the game there is the whole city with 108 stations, and a picture with 100 bikes that explains with a
small Markov chain why the docks by the trains fill up every weekday morning.

## Run it

Nothing to install and nothing to build: HTML, CSS and JavaScript modules, drawn on a canvas.

```bash
npm run dev     # http://localhost:5193, uses the small file server of Python 3
npm test        # Node 20 or newer, tested with 26
```

A link can open one minute of one day: `/?day=wed-evening&t=95` is Wednesday evening, 95 minutes after the start.

The first load is 16 files and 155 kB, or 91 kB as they travel over the network. On 24 December 2026 the game began
0.7 seconds after I opened the address on my Mac with an empty cache. The page was checked in Chromium at ten sizes
from 350 x 600 to 1920 x 1080 and in WebKit, the engine of Safari, at two. Both games were played with a mouse,
a finger and the keyboard. On my Mac Chromium draws 120 frames a second, also with the processor slowed down four
times. Firefox has not been tried. Without JavaScript the page shows still pictures instead of the games.

## How a day is put together

There are two public sources for October 2026:

- the trip files of the local bike share: where and when every ride began and ended;
- the history of the stations by CityBikes: how many bikes and free docks every station reported.

One line connects them:

```
bikes at a station now = bikes at the start + arrivals - departures + other changes
```

Arrivals and departures come from the rides, to the second. "Other changes" are what the rides do not explain:
staff who bring or take bikes, broken and repaired bikes and docks. They come from the history. The racks, the
map and the score all read this one table, so they cannot disagree.

Four things are easy to get wrong:

- **The history shows a ride about two minutes late.** I tried shifts from 0 to 5 minutes. With 2 minutes the
  fewest changes stay unexplained, in all three windows.
- **A station that is switched off is neither empty nor full.** The history goes on repeating its last numbers.
- **At two stations staff take the extra bikes by hand** in the rush hours of weekdays, so they never fill up.
  The page says so and does not count them.
- **Some station names exist on both sides of the river**, so only stations west of the Hudson are read.

## Measured

| | Wednesday, 21 October 2026, 7:00 to 10:00 | the same day, 16:00 to 19:00 | Saturday, 24 October 2026, 13:00 to 16:00 |
|---|---|---|---|
| Rides that began | 773 | 1,127 | 752 |
| Stations with no free dock for 10 minutes or more in all | 13 | 15 | 15 |
| Stations with no bike for 10 minutes or more in all | 26 | 17 | 9 |
| Full or empty at the same time, at most | 23, at 9:40 | 15, at 18:51 | 14, at 13:55 |
| Changes at the stations that the rides explain, without the two with staff | 91% | 92% | 97% |
| Minutes in which the table has the same number of bikes as the station reported | 95.1% | 94.1% | 96.4% |
| At most one bike away | 99.8% | 99.7% | 99.8% |

The last two lines are not an independent test, because the reports are used to make the table. They show how
little had to be smoothed away. The first Wednesday window is an ordinary one: the median weekday morning of
that October had 772.5 rides.

## How the game counts

A reward moves the end of one ride to another station at most 400 metres away in a straight line. One station
then has a bike less, the other one a bike more. The score is the number of minutes in which a station was full
or empty in real life and is not with the rewards.

How long does one bike matter? Until the station is full or empty in real life the next time. If the change
helps there, it counts until the station would have recovered anyway. If not, it ends there: a full station
cannot take one more bike.

Asking what one more bike would change at one station is a known idea.
[Raviv and Kolka (2013)](https://doi.org/10.1080/0740817X.2013.770186) answer it with probabilities for a day to
come, the game answers it for a day that is over.

| Station minutes, full or empty | Wednesday morning | Wednesday evening | Saturday afternoon |
|---|---|---|---|
| In real life, 108 stations | 2,450 | 1,447 | 1,734 |
| Saved by the best ten rewards I found | 557 | 368 | 387 |
| Saved by the best ten at the six stations by the trains | 376 | 83 | 118 |

The best ten come from a search that knows the whole day in advance: add the reward that helps most, exchange
one at a time, then take three out at random and fill up again, 60 times. Each reward has to help at the moment
when it is given. This is a search, not a proof, so there may be better tens.

## The chain

All 22 weekday mornings of October 2026, 7:00 to 10:00, 15,905 rides between three places. Of 100 rides:

| from | end by the trains | in the rest of Hoboken | in the rest of Jersey City |
|---|---|---|---|
| by the trains | 30 | 36 | 34 |
| the rest of Hoboken | 57 | 39 | 4 |
| the rest of Jersey City | 75 | 4 | 21 |

"By the trains" means 21 stations at most 400 metres from one of five train stations. 18 of 100 rides begin
there and 59 end there, but only 48 of 100 bikes find a dock there. If every bike made one ride after another,
the numbers would go 18, 59, 44, 49, 47, 48 and then stay.

## What it cannot do

- **It is a game, not a forecast.** Every rider says yes, and everybody else rides as they really did. In real
  life somebody else could take the moved bike, and that ride would change the next station too.
- **It counts minutes at stations, not people.** Somebody who found no bike and walked away is not in the trip files.
- **It shows two days in one place.** It does not say how much a reward programme would bring.
- **The way of a ride is not in the data.** On the map bikes go straight and at one speed.
- **The chain leaves a lot out:** the time of the day, the staff, and the bikes that nobody rides.

## What is where

| | |
|---|---|
| `public/js/engine.js` | the day and the game, without any drawing |
| `public/js/chain.js` | the Markov chain |
| `public/js/words.js` | every sentence that depends on numbers |
| `public/js/light.js` | the height of the sun and the colours |
| `public/js/app.js` | one game: time, offer, card, keys. The page has two of them |
| `public/js/view-*.js` | the drawings: racks, map, chain |
| `tools/build_data.py` | the two sources become `public/data/*.json` |
| `tools/best_ten.mjs` | the search for the best ten |
| `card/` | a small live picture of the project in one file, for my home page |
| `tests/` | the numbers in the texts, the balance of the bikes, the score, the light, the card |

The raw files are not here, they belong to their sources. With them on the disk:

```bash
python tools/build_data.py --trips trips-2026-10.csv --history stations-2026-10.parquet
npm run best    # about a minute
npm run card
```

The Python script needs pandas, pyarrow, NumPy and SciPy.

## Sources

- Rides: the public trip files of the local bike share, October 2026. The page uses them as a part of the game,
  they are not offered here as a data set. This project is not connected with the bike share.
- Stations: Bike-share data by CityBikes contributors and available from https://data.citybik.es, under the
  [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). What `public/data` takes from
  this history is available under the same licence.
- Typeface: Manrope, SIL Open Font License, see `public/fonts/Manrope-LICENSE.txt`.
