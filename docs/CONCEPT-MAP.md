# The concept map (D-106)

_2026-12-15, owner request after 1.6.0 ("the whole learning journey in 3D, step by step, like a full video; start from the
big picture; build one thing upon the other, with the foundations inside the journey, in order")._

The data is `src/journey/concepts.ts` (concepts, prerequisites, what each station teaches and uses, where every
encyclopedia entry and glossary term belongs); the tables below are generated from it. `tests/unit/concepts.test.ts`
fails when a station, a lab, a lesson or a 3D lesson step uses a concept whose prerequisites were not taught at an
earlier station, when a concept is taught twice or never, or when a lab, exhibit, lesson, field procedure,
encyclopedia entry or glossary term has no place on the map.

## How the app teaches now

- **Whole, then parts, then whole.** Unit 0 is an advance organiser: a 3D flight that follows the electricity from the
  power plant to the lights of a street, then pulls back to the whole picture. Units 1 to 5 go into the parts, each
  shown in the same world, and end in operating and planning the whole network.
- **Mayer's multimedia principles** in the 3D player (`src/journey/JourneyPage.tsx`):
  - pre-training: the first step names the main parts inside the scene before any process;
  - segmenting: learner-paced steps (play, pause, back, next), autoplay that waits for the caption to be read;
  - signalling: a ring under the part being talked about, the other parts dimmed, its label lit;
  - spatial contiguity: names and voltages are labels inside the scene, beside what they name;
  - coherence: one or two sentences per step, no decoration in the text.
- **Retrieval after teaching.** A question comes only after what it asks about has been taught (checks at the end of a
  3D lesson only; the first launch opens on the journey, never on a question).
- The teaching rules (docs/TEACHING-RULES.md) apply to every caption: terms defined where they first appear, values with
  their source, "-" never an en or em dash.

## Units

| unit | what | stations (path order) |
|---|---|---|
| 0 | The big picture: the journey of electricity from plant to home | `journey:u0` «رحلة الكهرباء» (3D) |
| 1 | The basics shown in that world: voltage, current and power; alternating current and 60 Hz; three phases; why the voltage is raised and lowered | `journey:u1-1`, `journey:u1-2`, `journey:u1-3`, `journey:u1-4` (3D), then `lab:power`, `lab:3ph` (practice), `check:7` |
| 2 | The parts up close: package substation, RMU, switching and mechanical interlocks, transformer, cable | `journey:u2-1`, `journey:u2-2`, `journey:u2-3`, `journey:u2-4` (3D), then `gallery:substation`, `gallery:rmu`, `gallery:tx`, `lab:tx`, `gallery:cable` (practice), `check:6` |
| 3 | When things go wrong: faults, short circuit, protection (fuse, relay, IDMT, transformer protection) | `lab:sc`, `lab:idmt`, `lab:tprot`, `check:3` |
| 4 | Operating the network: fault finding, isolation, restoration (the game), safety, interlocking, earthing | `lesson1` … `lesson3`, `field:isolate`, `lesson4`, `lab:ilock`, `lab:earth`, `inspect`, `check:4` |
| 5 | Planning and growth: cable sizing, transformer loading and heat, EV charging, rooftop PV, reliability | `lab:cable`, `lab:load`, `lab:pv`, `lab:rel`, `review`, `check:5` |

Unit 1 has four 3D lessons (D-107), before its two labs, which become their practice: «الجهد والتيار والقدرة»
(`u1-1`), «التيار المتردد و60 هرتز» (`u1-2`), «الأطوار الثلاثة» (`u1-3`) and «لماذا نرفع الجهد ونخفّضه» (`u1-4`), each 13
steps (11 teaching steps, then two checks), in the same world and player as Unit 0. Unit 2 has four 3D lessons (D-108),
before its exhibits and the transformer lab, which become their practice: «محطة التوزيع المدمجة» (`u2-1`), «وحدة الحلقة
الرئيسية من الداخل» (`u2-2`), «محوّل التوزيع من الداخل» (`u2-3`) and «كابل الجهد المتوسط» (`u2-4`), 11 or 12 teaching
steps and two checks each, on close-up models beside the same street. Units 3 to 5 have no 3D lesson yet: their stations
are unchanged, and the path marks each of these units «درسها ثلاثي الأبعاد قيد البناء». The second field procedure (`#/field/restore`) belongs to `restoration` (unit 4).
The encyclopedia «الموسوعة» stays for looking things up: each big-picture stage and each card links to the station that
teaches it (`teachingStation()`), for unit 0 to the exact step of the journey (`#/journey/u0?s=<n>`).

## Public facts used (Saudi 13.8 kV distribution, generic)

| fact | value | source |
|---|---|---|
| frequency | 60 Hz | KSA-02 (SEC Distribution Planning Standard), KSA-03 (Saudi Grid Code §2.4.2) |
| transmission voltages | 110, 115, 132, 230, 380 kV (the journey shows 380 kV and 132 kV) | KSA-03 §2.4.3 |
| bulk supply | 380/132 kV (Riyadh example; snippet-only) | KSA-32 |
| grid substations | 132/13.8 kV (Riyadh; snippet-only) | KSA-31 |
| distribution | 13.8 kV rings with RMUs; package substations 500, 1000, 1500 kVA, 13.8/0.4 kV | KSA-02 |
| low voltage | 400/230 V | KSA-01 |
| frequency band in normal operation (u1-2) | 59.9 to 60.1 Hz | KSA-03 §2.4.2 |
| LV network four-wire: three phases and the neutral (u1-3) | 4 conductors | KSA-05 |
| the GCC interconnection runs at 50 Hz and joins the Saudi 60 Hz grid through back-to-back HVDC (u1-2) | 50 Hz | KSA-19 |
| package unit: RMU, transformer and LV board in one unit; sizes (u2-1) | 500, 1000, 1500 kVA | KSA-02 §3.7.1(a) |
| MV cable rating in SEC's planning conditions (35 °C, 2.0 K·m/W, 1.0 m) (u2-4) | 300 A | KSA-02 Table 1.5 |
| unit substation's LV board for 500 kVA: main breaker, outgoing ways; screened louvres (u2-1) | 800 A; 8 × 300 A | R16-32 (SEC 56-SDMS-07C, 2020) |
| earth electrode of an MV installation (u2-1) | ≥ 4 rods, 16 mm × 2.4 m | EA-E08 (SEC SDCS-03 Part I §1.5) |
| RMU: two ring switches and a circuit-breaker tee-off; rated current; interlocks (u2-2) | 400 A | KSA-08 (SEC 32-SDMS-01 Rev.03 §4.1.9, §5.5) |
| VPIS is an indication, not proof of dead (u2-2) | - | OP-08 |
| distribution transformer: taps, vector group, uk, loss maxima (u2-3) | ±2 × 2.5 %; Dyn11; uk 5/6/6 %; P0 0.75 kW, Pk 4.7 kW (500 kVA) | T12-01 (SEC 51-SDMS-04) |
| MV cable 8.7/15 kV, 3 × 300 mm² Al XLPE, Cu screen 25 mm², PVC 3.6 mm; 384 A in soil 30 °C, 0.8 m, 1.2 K·m/W (u2-4) | as listed | AS2-13 (Saudi Cable MV catalogue) |

The generator's own voltage is not given a number (no public Saudi source in the bibliography); the journey calls it
«جهد المولّد».

## Changes to the brief's design (decided while building, D-106)

- `lab:ilock` sits in unit 4, not unit 2: its later steps use relays, grading and the safety rules (units 3 and 4). The
  RMU's own mechanical interlocks stay in unit 2 (`gallery:rmu`), as `mech-interlock`.
- The exhibits and the field procedure are now required stations: they teach what later stations use (`cb`, `fuse`,
  `earthing-switch`, `three-pos`, `safety-rules` …). A learner who skips them would meet those terms undefined.
- Voltage, current and power are named in unit 0 (the journey needs them to say why voltage is raised); unit 1 deepens
  them (alternating current, RMS, phase, P, Q, S, three-phase).
- Checks close their new units: `check:3` now also needs sc, `check:5` also load and pv, `check:6` only tx (check:2 is
  retired). Their state is derived from skill evidence, so nothing stored changes, but a 1.6.0 learner can see a check
  that was done become open (review journey-r1 m-6; tests/unit/path.test.ts).
- The game's lessons move to unit 4 (operating the network), as the brief says. Nothing is locked: a learner can still
  open lesson 1 at any time from the path, «استكشف» or the control room.

## Changes of D-107 (Unit 1 in 3D)

- Unit 1's 3D lessons now teach `resistance` (u1-1, with Ohm's law), `energy` (new concept, u1-1: kWh), `ac`,
  `frequency`, `rms`, `phase-angle` (u1-2), `three-phase`, `neutral`, `line-phase` (u1-3), `i2r` and `ratio` (u1-4).
  `lab:power` keeps `impedance`, `pq`, `pf`, `pfc`, `vdrop`; `lab:3ph` keeps `star-delta` and `power-3ph`; both use
  the rest as practice.
- `ratio` (the turns ratio) moves from unit 2 (`lab:tx`) to unit 1 (u1-4): Unit 0 named the step-up and step-down
  transformers but never said how a transformer sets its voltage, and u1-4 needs it to say why stepping down raises the
  current. Its prerequisites are now `transformer` and `ac`; `lab:tx` uses it (Dyn11, uk, parallel operation).
- I²R and the turns ratio were not covered by Unit 0 with numbers (it said "doubling the current makes four times the
  heat" in words), so u1-4 is a lesson of its own rather than a deeper Unit 0.

## Changes of D-108 (Unit 2 in 3D)

- Unit 2's 3D lessons now teach what its exhibits taught: `package`, `lv-board`, `busbar`, `earthing` (u2-1); `lbs`, `cb`,
  `fuse`, `earthing-switch`, `three-pos`, `mech-interlock`, `vpis`, `sf6`, `rmu-parts` (u2-2); `tx-parts`, `tap`, `dyn11`,
  `uk`, `tx-losses` (u2-3); `cable-layers`, `cable-screen` (u2-4). The four exhibits teach nothing new any more: they are
  practice (turn, cut, operate), and their station rows list what they use. `lab:tx` keeps `tx-parallel`.
- `busbar` and `earthing` move from the RMU exhibit to u2-1: the LV board's busbars and the substation's earthing are the
  first place a learner meets them, and u2-2 builds on both (busbars inside the RMU, the earthing switch).
- `lv-board` now reads "each through its own breaker": SEC's 2020 unit-substation specification gives outgoing breakers
  (MCCBs), not fuses; the fuse is taught in u2-2.

## Concepts by unit (103)

### Unit 0 · The big picture (23 concepts)

| id | Arabic | English | one line | prerequisites | taught at | source |
|---|---|---|---|---|---|---|
| `grid` | الشبكة الكهربائية | Power system | Everything between the power plant and the home: generation, then transmission, then distribution. | - | journey:u0 step 1 | - |
| `generation` | محطة التوليد | Power plant | A place that turns the energy of fuel (with generators) or sunlight (with panels) into electricity. | `grid` | journey:u0 step 2 | - |
| `voltage` | الجهد | Voltage | The electrical push that drives current, measured in volts (V); 1 kV = 1000 V. | - | journey:u0 step 3 | - |
| `current` | التيار | Current | The flow of electricity in a conductor, measured in amperes (A). | `voltage` | journey:u0 step 3 | - |
| `power-basic` | القدرة | Power | The energy electricity carries each second, in watts (W); in the simplest case, voltage × current. | `voltage`, `current` | journey:u0 step 4 | - |
| `transformer` | المحوّل | Transformer | A machine that changes voltage up or down. | `voltage` | journey:u0 step 5 | - |
| `step-up` | محوّل الرفع | Step-up transformer | A transformer at the plant that raises the generator voltage to the transmission voltage. | `transformer`, `generation` | journey:u0 step 5 | - |
| `hv-current` | جهد أعلى، تيار أقل | Higher voltage, lower current | For the same power, the higher the voltage the lower the current, because power = voltage × current. | `power-basic`, `step-up` | journey:u0 step 6 | - |
| `losses` | الخسائر | Losses | Energy lost as heat in the wires; doubling the current makes it four times larger. | `current` | journey:u0 step 7 | - |
| `hv-why` | لماذا يُنقل بجهد عالٍ | Why transmit at high voltage | High voltage means less current, and less current means lower losses. | `hv-current`, `losses` | journey:u0 step 7 | - |
| `transmission` | شبكة النقل | Transmission grid | Lines on towers that carry electricity at high voltage; the Saudi standard voltages are 110, 115, 132, 230 and 380 kV. | `hv-why` | journey:u0 step 8 | KSA-03 |
| `step-down` | خفض الجهد | Stepping down | A transformer lowers the voltage near where electricity is used. | `transformer`, `transmission` | journey:u0 step 9 | - |
| `bulk` | محطة إمداد رئيسية | Bulk supply substation | Steps 380 kV down to 132 kV for the lines entering the city (Riyadh example). | `step-down` | journey:u0 step 9 | KSA-32 |
| `substation` | محطة التحويل | Grid substation | Steps 132 kV down to 13.8 kV and sends the feeders out to the districts. | `step-down` | journey:u0 step 10 | KSA-31 |
| `mv` | الجهد المتوسط | Medium voltage | The distribution voltage inside the districts: 13.8 kV in this app (11, 33 and 34.5 kV are also in use in Saudi Arabia). | `substation` | journey:u0 step 10 | KSA-02, KSA-09 |
| `cable` | الكابل الأرضي | Underground cable | Insulated conductors laid under the ground. | `current` | journey:u0 step 11 | - |
| `feeder` | المغذّي | Feeder | A 13.8 kV cable circuit that leaves the grid substation to supply part of the city. | `mv`, `cable`, `substation` | journey:u0 step 11 | - |
| `ring` | الحلقة | Ring | Feeders laid in a loop, so electricity can reach each point from two sides. | `feeder` | journey:u0 step 11 | KSA-02 |
| `switch` | المفتاح | Switch | A device that connects or disconnects an electric circuit. | `current` | journey:u0 step 12 | - |
| `rmu` | وحدة الحلقة الرئيسية (RMU) | Ring main unit (RMU) | Two ring switches and a third way out that feeds the transformer, in one unit at each point. | `ring`, `switch` | journey:u0 step 12 | KSA-02 |
| `dist-tx` | محوّل التوزيع | Distribution transformer | Steps 13.8 kV down to 400/230 V for the homes. | `step-down`, `rmu` | journey:u0 step 13 | KSA-02 |
| `lv` | الجهد المنخفض | Low voltage | The voltage homes use: 400/230 V. | `dist-tx` | journey:u0 step 13 | KSA-01 |
| `lv-cable` | كابل الجهد المنخفض | Low-voltage cable | Carries electricity from the distribution transformer to the homes. | `lv`, `cable` | journey:u0 step 14 | - |

### Unit 1 · The basics (18 concepts)

| id | Arabic | English | one line | prerequisites | taught at | source |
|---|---|---|---|---|---|---|
| `ac` | التيار المتردد | Alternating current | Voltage and current that reverse direction at a fixed rate every second; the transformer works only with it. | `voltage`, `current`, `transformer` | journey:u1-2 step 1 | - |
| `frequency` | التردد (60 Hz) | Frequency (60 Hz) | The number of full cycles each second; the Saudi grid runs at 60 Hz. | `ac` | journey:u1-2 step 4 | KSA-02, KSA-03 |
| `rms` | القيمة الفعّالة | RMS value | The steady value of an AC voltage or current that gives the same heating as direct current. | `ac` | journey:u1-2 step 9 | - |
| `phase-angle` | زاوية الطور | Phase angle | By how many degrees one wave leads or lags another within the cycle, such as the current against the voltage. | `ac`, `frequency` | journey:u1-2 step 10 | - |
| `resistance` | المقاومة | Resistance | What opposes current and turns energy into heat, in ohms (Ω). | `current`, `voltage` | journey:u1-1 step 5 | - |
| `impedance` | الممانعة | Impedance | Resistance and reactance together, opposing alternating current. | `resistance`, `ac` | lab:power | - |
| `pq` | القدرة الفعّالة وغير الفعّالة والظاهرية | Active, reactive and apparent power | The voltage × current of Unit 0 is S, in VA; P = S × power factor, in W, does the work, and Q swaps energy back and forth. | `power-basic`, `rms`, `phase-angle` | lab:power | - |
| `pf` | معامل القدرة | Power factor | P ÷ S: the share of the power that does work. | `pq` | lab:power | - |
| `pfc` | تحسين معامل القدرة | Power-factor correction | Capacitors supply Q locally, so the network current falls. | `pf` | lab:power | - |
| `i2r` | خسائر I²R | I²R losses | The heat in a conductor = current squared × resistance. | `losses`, `resistance` | journey:u1-4 step 2 | - |
| `energy` | الطاقة الكهربائية (kWh) | Electrical energy (kWh) | Power × time; the home's meter counts it in kilowatt-hours (kWh). | `power-basic` | journey:u1-1 step 10 | - |
| `ratio` | نسبة التحويل | Turns ratio | In an ideal transformer the ratio of the voltages equals the ratio of the turns of its two windings; the currents go by the inverse ratio. | `transformer`, `ac` | journey:u1-4 step 7 | - |
| `vdrop` | هبوط الجهد | Voltage drop | The fall in voltage along a cable caused by its impedance and its current. | `impedance` | lab:power | - |
| `three-phase` | النظام ثلاثي الأطوار | Three-phase system | Three equal voltages 120° apart in the cycle, on three conductors. | `ac`, `phase-angle` | journey:u1-3 step 2 | - |
| `line-phase` | جهد الخط وجهد الطور | Line and phase voltage | Line voltage = √3 × phase voltage: 400 V between two phases and 230 V from a phase to neutral. | `three-phase`, `lv` | journey:u1-3 step 6 | KSA-01 |
| `neutral` | التعادل | Neutral | The common return conductor from the star point. | `three-phase` | journey:u1-3 step 4 | - |
| `star-delta` | نجمة ودلتا | Star and delta | The two ways to connect three windings: to a common point, or end to end in a ring. | `three-phase`, `neutral` | lab:3ph | - |
| `power-3ph` | القدرة ثلاثية الأطوار | Three-phase power | S = √3 × line voltage × current. | `three-phase`, `line-phase`, `pq` | lab:3ph | - |

### Unit 2 · The parts up close (21 concepts)

| id | Arabic | English | one line | prerequisites | taught at | source |
|---|---|---|---|---|---|---|
| `package` | محطة التوزيع المدمجة | Package substation | An RMU, a transformer and an LV board in one unit on the pavement: 500, 1000 or 1500 kVA. | `rmu`, `dist-tx`, `lv` | journey:u2-1 step 2 | KSA-02 |
| `lv-board` | لوحة الجهد المنخفض | LV board | The board the LV cables branch from, each through its own breaker. | `lv`, `lv-cable` | journey:u2-1 step 7 | - |
| `busbar` | قضيب التوزيع | Busbar | A bar per phase that joins the units of a switchboard. | `three-phase`, `switch` | journey:u2-1 step 7 | - |
| `lbs` | مفتاح الفصل تحت الحمل | Load-break switch | A switch that breaks normal load current. | `switch` | journey:u2-2 step 3 | - |
| `cb` | القاطع | Circuit breaker | A switch able to break very large currents, far above load current. | `switch`, `lbs` | journey:u2-2 step 4 | - |
| `fuse` | المصهر | Fuse | A wire that melts and opens the circuit when the current stays above its limit long enough. | `current` | journey:u2-2 step 5 | - |
| `earthing` | التأريض | Earthing | Connecting a metal part or a conductor to the earth through a low-resistance conductor. | `resistance` | journey:u2-1 step 9 | - |
| `earthing-switch` | مفتاح التأريض | Earthing switch | Connects the three cable conductors to earth and to each other before work on it. | `earthing`, `switch`, `cable` | journey:u2-2 step 6 | - |
| `three-pos` | المفتاح ثلاثي الأوضاع | Three-position switch | Closed, open, earthed; it always passes through open. | `earthing-switch`, `lbs` | journey:u2-2 step 7 | - |
| `mech-interlock` | التعشيق الميكانيكي | Mechanical interlock | A lock inside the switchgear that makes a wrong move impossible, such as opening the cable box before earthing. | `three-pos` | journey:u2-2 step 8 | - |
| `vpis` | مؤشر وجود الجهد | Voltage presence indicator | Lamps lit while the cable is live; a dark lamp does not prove it dead. | `voltage`, `rmu` | journey:u2-2 step 9 | - |
| `sf6` | غاز SF6 | SF6 gas | An insulating gas that fills the RMU tank and quenches the switching arc. | `rmu`, `switch` | journey:u2-2 step 10 | - |
| `rmu-parts` | أجزاء الـRMU | Parts of the RMU | The tank, busbars, switches, fuse or breaker, cable box and operating mechanism. | `busbar`, `sf6`, `three-pos`, `cb`, `fuse` | journey:u2-2 step 12 | - |
| `tx-parts` | أجزاء المحوّل | Parts of the transformer | Core, windings, oil, tank, bushings, tap changer and conservator. | `dist-tx` | journey:u2-3 step 2 | - |
| `uk` | جهد القصر النسبي uk | Short-circuit voltage uk | The transformer impedance in per cent; it sets its voltage drop and the fault current behind it. | `impedance`, `ratio`, `vdrop` | journey:u2-3 step 9 | - |
| `tx-losses` | مفاقيد المحوّل وكفاءته | Transformer losses and efficiency | Core losses are fixed; winding losses grow with the square of the load. | `tx-parts`, `i2r` | journey:u2-3 step 11 | - |
| `tap` | مبدّل الجهد | Tap changer | Changes the number of turns used to adjust the output voltage; operated with the transformer off. | `tx-parts` | journey:u2-3 step 5 | - |
| `dyn11` | Dyn11 | Dyn11 | Delta on 13.8 kV, star with neutral on 400 V, the LV voltages 30° ahead. | `star-delta`, `ratio` | journey:u2-3 step 7 | - |
| `tx-parallel` | التشغيل المتوازي | Parallel operation | Two transformers on one busbar share the load when their ratio, uk and connection match. | `uk`, `dyn11` | lab:tx | - |
| `cable-layers` | طبقات كابل الجهد المتوسط | Layers of an MV cable | Conductor, XLPE insulation between two semiconducting layers, metallic screen, armour and sheath. | `cable`, `mv` | journey:u2-4 step 2 | - |
| `cable-screen` | الشاشة المعدنية | Metallic screen | The earthed layer around each core’s insulation; it carries earth-fault current. | `cable-layers`, `earthing` | journey:u2-4 step 7 | - |

### Unit 3 · When things go wrong (14 concepts)

| id | Arabic | English | one line | prerequisites | taught at | source |
|---|---|---|---|---|---|---|
| `fault` | العطل | Fault | An unintended path for current, such as damaged cable insulation. | `current`, `cable` | lab:sc | - |
| `short-circuit` | تيار القصر | Short-circuit current | The current in a fault, limited only by the impedance of the path from the source. | `fault`, `impedance` | lab:sc | - |
| `fault-level` | مستوى القصر Ik3 | Fault level Ik3 | The three-phase fault current at a point, by the IEC 60909 method. | `short-circuit`, `three-phase`, `uk` | lab:sc | - |
| `per-unit` | الوحدة النسبية | Per unit | Every value divided by a base value, so impedances at different voltages add up. | `impedance`, `ratio` | lab:sc | - |
| `earth-fault` | العطل الأرضي | Earth fault | A fault from a phase to earth, whose current returns through earth and the screen. | `fault`, `earthing`, `neutral`, `cable-screen` | lab:sc | - |
| `ner` | مقاومة تأريض التعادل | Neutral earthing resistor | A resistor between the star point and earth that limits earth-fault current. | `earth-fault`, `star-delta` | lab:sc | - |
| `protection` | الحماية | Protection | What detects a fault and disconnects it before the cable or equipment is damaged. | `fault`, `cb` | lab:idmt | - |
| `relay` | المرحّل | Relay | A device that measures current and tells the breaker to trip. | `protection` | lab:idmt | - |
| `idmt` | المنحنى الزمني العكسي (IDMT) | Inverse time (IDMT) | The larger the current, the shorter the trip time. | `relay`, `short-circuit` | lab:idmt | - |
| `grading` | التنسيق | Grading | The relay nearest the fault trips first; the rest stay in. | `idmt` | lab:idmt | - |
| `cti` | هامش التنسيق | Grading margin | The time difference between two relays in series on the same fault. | `grading` | lab:idmt | - |
| `ct` | محوّل التيار | Current transformer | Gives the relay a small copy of the conductor current. | `ratio`, `relay` | lab:tprot | - |
| `inrush` | تيار الاندفاع | Inrush current | A large, short current when a transformer is energised; not a fault. | `transformer`, `current` | lab:tprot | - |
| `tx-protection` | حماية المحوّل | Transformer protection | A fuse, or a breaker and relay, that clear a transformer fault without tripping on inrush. | `fuse`, `relay`, `ct`, `inrush`, `grading` | lab:tprot | - |

### Unit 4 · Operating the network (14 concepts)

| id | Arabic | English | one line | prerequisites | taught at | source |
|---|---|---|---|---|---|---|
| `trip` | فصل المغذّي | Feeder trip | The feeder breaker at the substation trips on a fault, and everything behind it loses supply. | `protection`, `feeder` | lesson1 | - |
| `fpi` | مؤشر مرور العطل | Fault passage indicator | Raises a flag when fault current has passed it. | `fault`, `rmu` | lesson1 | - |
| `nop` | نقطة الفتح الطبيعية | Normally open point | The ring switch left open; closing it feeds from the other side. | `ring`, `switch` | lesson1 | - |
| `fault-finding` | تحديد موقع العطل | Fault location | The faulted cable lies between the last raised indicator and the first lowered one. | `fpi`, `trip` | lesson1 | - |
| `isolation` | عزل العطل | Isolation | Opening the switches at both ends of the faulted cable. | `fault-finding`, `switch` | lesson1 | - |
| `restoration` | إعادة التغذية | Restoration | Re-closing the breaker, then the open point, so everyone off the faulted cable is supplied again. | `isolation`, `nop` | lesson1 | - |
| `lbs-limit` | ما لا يقطعه المفتاح | What a switch cannot break | A load-break switch cannot break short-circuit current; a breaker can. | `lbs`, `cb`, `short-circuit` | lesson2 | - |
| `earth-fpi` | المؤشر الأرضي فقط | Earth-only indicator | It cannot see a fault without earth current, so its lowered flag proves nothing. | `fpi`, `earth-fault` | lesson3 | - |
| `safety-rules` | قواعد السلامة | Safety rules | Disconnect, secure against re-closing, prove dead, earth, then guard what is near. | `isolation`, `earthing-switch`, `vpis`, `mech-interlock` | field:isolate | - |
| `permit` | تصريح العمل | Permit to work | A document issued only once the section is isolated, secured and earthed. | `safety-rules` | lesson4 | - |
| `interlock-kinds` | أنواع التعشيق | Kinds of interlock | Mechanical, trapped key, electrical, and protection logic such as reverse blocking. | `mech-interlock`, `relay`, `grading`, `safety-rules` | lab:ilock | - |
| `epr` | ارتفاع جهد الأرض | Earth potential rise | In an earth fault the ground around the substation rises in voltage = earth current × earthing resistance. | `earth-fault`, `resistance` | lab:earth | - |
| `touch-step` | جهد اللمس والخطوة | Touch and step voltage | The voltage between hand and feet, or between the feet, near an earth electrode. | `epr` | lab:earth | - |
| `scada` | سكادا ووحدة RTU | SCADA and the RTU | Read the RMU state and carry out open and close commands remotely. | `rmu`, `switch` | inspect | - |

### Unit 5 · Planning and growth (13 concepts)

| id | Arabic | English | one line | prerequisites | taught at | source |
|---|---|---|---|---|---|---|
| `ampacity` | سعة تيار الكابل | Cable ampacity | The largest current a cable carries without its insulation exceeding its allowed temperature, with correction factors. | `cable-layers`, `i2r` | lab:cable | - |
| `cable-sc` | تحمّل القصر I²t | Short-circuit withstand I²t | The cable withstands the fault current until protection clears it. | `ampacity`, `fault-level`, `protection` | lab:cable | - |
| `cable-size` | اختيار مقطع الكابل | Cable sizing | The smallest size that meets ampacity, voltage drop and short-circuit withstand together. | `ampacity`, `vdrop`, `cable-sc` | lab:cable | - |
| `hot-spot` | النقطة الأسخن في المحوّل | Transformer hot spot | The hottest point of the winding; it rises with load and ambient temperature. | `tx-losses` | lab:load | - |
| `ageing` | تقادم العزل | Insulation ageing | Every 6 K above the reference temperature doubles the ageing rate of paper insulation (IEC 60076-7). | `hot-spot` | lab:load | - |
| `ev` | شحن السيارات الكهربائية | EV charging | A large new evening load; managed charging moves it into the night. | `hot-spot`, `power-3ph` | lab:load | - |
| `pv` | الألواح الشمسية على السطح | Rooftop PV | Small generation at the customer on the LV network. | `generation`, `lv-cable` | lab:pv | - |
| `pv-rise` | ارتفاع الجهد ظهرًا | Midday voltage rise | Current flowing back from PV raises the voltage at the far end of the feeder. | `pv`, `vdrop` | lab:pv | - |
| `hosting` | السعة الاستيعابية | Hosting capacity | The most PV a feeder takes without breaking its voltage or current limits. | `pv-rise`, `ampacity` | lab:pv | - |
| `pv-q` | امتصاص Q بالعاكس | Reactive absorption by the inverter | The inverter absorbs reactive power, which lowers the voltage rise. | `pv-rise`, `pq` | lab:pv | - |
| `reliability` | مؤشرات الموثوقية | Reliability indices | SAIFI counts interruptions and SAIDI their minutes, per customer per year. | `restoration` | lab:rel | - |
| `flisr` | FLISR | FLISR | Fault location, isolation and service restoration done automatically through SCADA. | `reliability`, `scada`, `fault-finding` | lab:rel | - |
| `sld` | المخطط أحادي الخط | Single-line diagram | The network drawn with one line for the three phases, with IEC symbols for breaker, switch and fuse. | `rmu-parts`, `tx-protection` | review | - |

## Stations in path order

| unit | station | teaches | uses |
|---|---|---|---|
| 0 | `journey:u0` (17 steps) | `grid`, `generation`, `voltage`, `current`, `power-basic`, `transformer`, `step-up`, `hv-current`, `losses`, `hv-why`, `transmission`, `step-down`, `bulk`, `substation`, `mv`, `cable`, `feeder`, `ring`, `switch`, `rmu`, `dist-tx`, `lv`, `lv-cable` | - |
| 1 | `journey:u1-1` (13 steps) | `resistance`, `energy` | `voltage`, `current`, `power-basic`, `lv`, `lv-cable` |
| 1 | `journey:u1-2` (13 steps) | `ac`, `frequency`, `rms`, `phase-angle` | `voltage`, `current`, `transformer`, `generation`, `grid` |
| 1 | `journey:u1-3` (13 steps) | `three-phase`, `neutral`, `line-phase` | `transmission`, `ac`, `phase-angle`, `generation`, `current`, `lv-cable`, `lv`, `mv`, `power-basic` |
| 1 | `journey:u1-4` (13 steps) | `i2r`, `ratio` | `hv-why`, `step-up`, `step-down`, `losses`, `resistance`, `current`, `power-basic`, `transformer`, `ac`, `substation`, `mv`, `lv` |
| 1 | `lab:power` | `impedance`, `pq`, `pf`, `pfc`, `vdrop` | `power-basic`, `cable`, `losses`, `resistance`, `ac`, `frequency`, `rms`, `phase-angle`, `i2r` |
| 1 | `lab:3ph` | `star-delta`, `power-3ph` | `ac`, `pq`, `lv`, `three-phase`, `line-phase`, `neutral` |
| 1 | `check:7` | - | `pq`, `power-3ph` |
| 2 | `journey:u2-1` (13 steps) | `package`, `lv-board`, `busbar`, `earthing` | `rmu`, `dist-tx`, `ring`, `lv-cable`, `lv`, `power-3ph`, `line-phase`, `pq`, `cable`, `ratio`, `neutral`, `three-phase`, `resistance`, `current`, `i2r` |
| 2 | `journey:u2-2` (14 steps) | `lbs`, `cb`, `fuse`, `earthing-switch`, `three-pos`, `mech-interlock`, `vpis`, `sf6`, `rmu-parts` | `rmu`, `ring`, `busbar`, `three-phase`, `switch`, `current`, `earthing`, `cable`, `voltage` |
| 2 | `journey:u2-3` (14 steps) | `tx-parts`, `tap`, `dyn11`, `uk`, `tx-losses` | `dist-tx`, `package`, `three-phase`, `ratio`, `power-3ph`, `star-delta`, `phase-angle`, `neutral`, `line-phase`, `impedance`, `vdrop`, `i2r` |
| 2 | `journey:u2-4` (13 steps) | `cable-layers`, `cable-screen` | `ring`, `cable`, `mv`, `three-phase`, `current`, `voltage`, `line-phase`, `earthing`, `i2r` |
| 2 | `gallery:substation` | - | `package`, `lv-board`, `busbar`, `earthing`, `rmu`, `dist-tx`, `lv-cable`, `ring` |
| 2 | `gallery:rmu` | - | `rmu-parts`, `busbar`, `lbs`, `cb`, `fuse`, `earthing-switch`, `three-pos`, `mech-interlock`, `vpis`, `sf6`, `ring`, `three-phase` |
| 2 | `gallery:tx` | - | `tx-parts`, `tap`, `dyn11`, `uk`, `tx-losses`, `dist-tx` |
| 2 | `lab:tx` | `tx-parallel` | `tx-parts`, `uk`, `tx-losses`, `dyn11`, `tap`, `impedance`, `vdrop`, `star-delta`, `line-phase`, `ratio` |
| 2 | `gallery:cable` | - | `cable-layers`, `cable-screen`, `cable`, `mv`, `earthing` |
| 2 | `check:6` | - | `ratio`, `uk`, `tx-losses`, `dyn11` |
| 3 | `lab:sc` | `fault`, `short-circuit`, `fault-level`, `per-unit`, `earth-fault`, `ner` | `impedance`, `uk`, `three-phase`, `cable-screen`, `star-delta` |
| 3 | `lab:idmt` | `protection`, `relay`, `idmt`, `grading`, `cti` | `cb`, `fault-level`, `earth-fault` |
| 3 | `lab:tprot` | `ct`, `inrush`, `tx-protection` | `fuse`, `cb`, `relay`, `idmt`, `grading`, `fault-level`, `dist-tx` |
| 3 | `check:3` | - | `fault-level`, `idmt`, `tx-protection` |
| 4 | `lesson1` | `trip`, `fpi`, `fault-finding`, `nop`, `isolation`, `restoration` | `ring`, `rmu`, `switch`, `protection`, `cb`, `fault` |
| 4 | `lesson2` | `lbs-limit` | `lbs`, `cb`, `short-circuit`, `isolation` |
| 4 | `lesson3` | `earth-fpi` | `fpi`, `earth-fault`, `fault-finding` |
| 4 | `field:isolate` | `safety-rules` | `isolation`, `earthing-switch`, `vpis`, `mech-interlock`, `three-pos` |
| 4 | `lesson4` | `permit` | `safety-rules`, `restoration` |
| 4 | `lab:ilock` | `interlock-kinds` | `mech-interlock`, `relay`, `grading`, `cb`, `safety-rules` |
| 4 | `lab:earth` | `epr`, `touch-step` | `earth-fault`, `earthing`, `ner`, `resistance` |
| 4 | `inspect` | `scada` | `rmu-parts`, `sf6`, `fpi` |
| 4 | `check:4` | - | `interlock-kinds`, `epr` |
| 5 | `lab:cable` | `ampacity`, `cable-sc`, `cable-size` | `cable-layers`, `vdrop`, `fault-level`, `protection`, `i2r` |
| 5 | `lab:load` | `hot-spot`, `ageing`, `ev` | `tx-losses`, `power-3ph` |
| 5 | `lab:pv` | `pv`, `pv-rise`, `hosting`, `pv-q` | `vdrop`, `pq`, `lv-cable`, `ampacity`, `fuse`, `protection` |
| 5 | `lab:rel` | `reliability`, `flisr` | `restoration`, `scada`, `fault-finding`, `nop` |
| 5 | `review` | `sld` | `rmu-parts`, `tx-protection`, `cb`, `lbs` |
| 5 | `check:5` | - | `cable-size`, `hot-spot`, `hosting`, `reliability` |
