# 15 — RMU workshop: functional units, configurations, protection, SCADA points, SLD symbols

Research date: 2026-11-27. Source IDs in this file are **[R15-xx]** (new) or IDs already in `SOURCES.md` (reused).

**How each item is labelled**
- **read**: I fetched and read the document text. Page numbers are the document's own printed page unless marked "PDF p.".
- **snippet-only**: I saw only a search-engine summary or a TOC, not the clause text.
- **judgment**: general engineering reasoning. It is not a sourced rule, and the game must present it as advice, not as a standard.
- **NOT FOUND**: I searched and found no public source.

No alfanar material was searched for or used. SEC's corporate news item [OP-37] names a partner company, so this file does not cite it.

---

## 0. Sources used in this file

| ID | Document | URL | Status |
|---|---|---|---|
| R15-01 | SEC **32-SDMS-01 Rev.03**, *Specifications for Non-Extensible SF6 Insulated Ring Main Unit, 17.5 kV*, Distribution Services Sector, 03/2022, 25 pp. (same document as [KSA-08]) | https://www.se.com.sa/-/media/8B150598112847D69CFEF50CD48009E1.ashx | read (full text, pdftotext) |
| R15-02 | SEC **32-SDMS-04**, *Motorized Non-Extensible SF6 Insulated RMU 17.5 kV*, 20-05-2008, 24 pp., incl. Appendix "Phase and Ground Over current Protective Relays … (50/51,50N/51N) for RMUs" (same as [KSA-07]) | https://www.se.com.sa/-/media/74B655BE122546C5B7987F4E1FC8E8A5.ashx | read (full text) |
| R15-03 | SEC **32-SDMS-13 Rev.00**, *Specifications for MV Special Use Smart RMU (630A)*, 10/2023, 49 pp. (incl. Appendix 1 "ATS patch panel requirements"; Appendix 2 I/O list is an image, not readable as text) | https://www.se.com.sa/-/media/9BEF53D749EA47DFBFDA74CC331DCE8A.ashx | read (text; App. 2 not extractable) |
| R15-04 | SEC **32-SDMS-02**, *MV Metered Ring Main Unit up to 36 kV*, 15-09-2004 | https://www.se.com.sa/-/media/FDE782D83FD940B6A8987F234285DA2E.ashx | read |
| R15-05 | SEC **38-SDMS-06 Rev.0**, *Smart Earth Fault Indicator for Underground Distribution Networks*, 11/07/2019 | https://www.se.com.sa/-/media/EFB65629A8CC4F10907BA5DC97D97778.ashx | read |
| R15-06 | SEC **Distribution Planning Standard (DPS)**, March 2004 (third-party host; same as [KSA-02]) | https://mm4design.wordpress.com/wp-content/uploads/2014/09/dps-sec.pdf | read |
| R15-07 | SEC **56-SDMS-01 Rev.01**, *13.8 kV Unit Substations*, 2004 (same as [KSA-06]) | https://www.se.com.sa/-/media/66DAAD85EEFB437DBBDF96D3E34E244B.ashx | read |
| R15-08 | **IS/IEC 62271-1:2007** (identical Indian adoption), clauses 3.6.5 and 5.9 (same file as [PQ-21]) | https://law.resource.org/pub/in/bis/S05/is.iec.62271.1.2007.pdf | read |
| R15-09 | **IS/IEC 62271-200:2003** (identical adoption), cl. 3.101–3.103, 5.11 | https://law.resource.org/pub/in/bis/S05/is.iec.62271.200.2003.pdf | read (OCR text, some garbling) |
| R15-10 | **IS/IEC 62271-105:2002** (identical adoption), Introduction and cl. 8.101–8.102 | https://law.resource.org/pub/in/bis/S05/is.iec.62271.105.2002.pdf | read (one formula is an image) |
| R15-11 | **IS/IEC 62271-102:2001** (2003 adoption) cl. 3.4.105; and **IEC 62271-102:2001/AMD1:2011** iTeh sample | https://law.resource.org/pub/in/bis/S05/is.iec.62271.102.2003.pdf ; https://cdn.standards.iteh.ai/samples/17067/e348b2d29f2549479d9b2f2d88b914be/IEC-62271-102-2001-AMD1-2011.pdf | read |
| R15-12 | **IEC 62271-103:2021** VDE preview (scope + TOC) | https://www.vde-verlag.de/iec-normen/preview-pdf/info_iec62271-103%7Bed2.0%7Db.pdf | read (preview only) |
| R15-13 | **IEC 62271-100 Ed.3** VDE preview (scope) | https://www.vde-verlag.de/iec-normen/preview-pdf/info_iec62271-100%7Bed3.0%7Db.pdf | read (preview only) |
| R15-14 | **IEC 62271-213:2021 Ed.1** VDE preview (foreword + scope) | https://www.vde-verlag.de/iec-normen/preview-pdf/info_iec62271-213%7Bed1.0%7Db.pdf | read (preview only) |
| R15-15 | **IS/IEC 60947-3:1999**, cl. 2.1 (quotes IEV 441-14-10 "switch (mechanical)") | https://law.resource.org/pub/in/bis/S05/is.iec.60947.3.1999.pdf | read |
| R15-16 | **IS/IEC 60947-1:2007**, cl. 2.2.11 (quotes IEV 441-14-20 "circuit-breaker") | https://law.resource.org/pub/in/bis/S05/is.iec.60947.1.2007.pdf | read |
| R15-17 | **IS 12032 (Part 7):1987 = IEC Pub 617-7 (1983)**, graphical symbols, switchgear (pp. 4, 20, 32 inspected as images) | https://law.resource.org/pub/in/bis/S05/is.12032.7.1987.pdf | read (symbol pages viewed as images) |
| R15-18 | IS 12032 Part 6 (IEC 617-6: CT 06-13-xx, VT 06-13-01) and Part 2 (earth 02-15-01) | https://law.resource.org/pub/in/bis/S05/is.12032.6.1987.pdf ; https://law.resource.org/pub/in/bis/S05/is.12032.2.1987.pdf | read (symbol numbers and names from text only; shapes not inspected) |
| R15-19 | ABB *SafeRing/SafePlus 12–24 kV catalogue* 1VDD006104, 07-2022 | https://library.e.abb.com/public/bb38f74c9b404b4b89745cde2a4b0dba/1VDD006104_Catalogue_SR-SP_12-24kV_EN_07-2022.pdf | read |
| R15-20 | Schneider Electric *RM6 catalogue 2015* (distributor-hosted copy) | https://www1.lk.dk/flipbooks/RM6-Catalogue-2015/content/RM6-Catalogue-2015.pdf | read |
| R15-21 | Wikipedia, "ANSI device numbers" (secondary summary of IEEE C37.2) | https://en.wikipedia.org/wiki/ANSI_device_numbers | read (secondary) |
| R15-22 | Scribd copy of SEC **32-SDMS-11 Rev.1** (02/2021), *MV Automated Ring Main Unit up to 36 kV* (same as [OP-26]) | https://www.scribd.com/document/611761079/32-SDMS-11-Rev-1 | snippet-only (unofficial copy; not fetched) |
| R15-23 | IEC graphical-symbol library entries S00219 / S00291 / S00292 | https://library.iec.ch/grasymb/grasymb.nsf/(SysSymbol)/S00219 | snippet-only (HTTP 403 on fetch) |

Sources reused from `SOURCES.md` without re-reading: [KSA-01] SEC PV connection standard (LV 400/230 V); [KSA-03] Grid Code 2007 (110/115/132/230/380 kV); [KSA-04] SERA PQ draft (69 kV); [KSA-24] Hitachi Medinah (380/110 kV → 110/13.8 kV); [KSA-31]/[KSA-32] (132/13.8 kV Riyadh, 380/132 kV, 380/115/13.8 kV: snippet-only); [OP-05]/[OP-08] SSEN manuals; [OP-14] IEC 62271-213 webstore; [OP-28] RTU vendor pages; [PR-08] ABB MV fuse catalogue; [PR-13] ABB REJ603 product guide; [S-33]/[S-34] SF6 red zone.

---

## 1. Big picture in Saudi Arabia

### 1.1 Voltage hierarchy

| Level | Voltages | Evidence | Status |
|---|---|---|---|
| Transmission | **110, 115, 132, 230, 380 kV** | Grid Code 2007 §2.4.3 [KSA-03] | read (earlier round) |
| Bulk supply / grid stations | Riyadh: 380/132 kV bulk points and **132/13.8 kV** distribution grid stations. Western region: 380/110 kV feeding 110/13.8 kV. Eastern: 380/115/13.8 kV | [KSA-24] read; [KSA-31], [KSA-32] snippet-only | mixed |
| 69 kV | A Distribution Code level in the SERA PQ draft. The DPS says MV planning excludes it: "(69 kV is not included)" | [KSA-04]; R15-06 §2.1 p.21 | read |
| Medium voltage (MV) | "MV covers **33KV and 13.8KV** networks as standard medium voltages as well as **34.5 kV & 11 kV**" | R15-06 §2.1, p.21 | read |
| Low voltage (LV) | 400/230 V (new), 380/220 V and 220/127 V (older) | [KSA-01] | read (earlier round) |

DPS definition: a **Bulk Supply Point** is "An in feed point from higher to a lower voltage level on the transmission system" (R15-06 §1.2.2, p.5). **read**

### 1.2 Where the equipment sits (13.8 kV urban chain)

1. **Grid station** (for example 132/13.8 kV): its 13.8 kV feeder circuit breakers start the MV feeders ([KSA-31] snippet-only; the feeder breaker's position follows from R15-02 App. 2.1.1 "upstream" device; see §3).
2. **MV feeders run as an open loop.** The "Single loop system shall be considered as the most-preferred SEC feeder configuration". It is two radial feeders "looped between two neighboring grid stations if possible", and the network "shall be operated radially" with a normally-open point (NOP) (R15-06 §2.2.3–2.2.5; summarised in `01-ksa-grid-context.md`). **read**
3. **RMUs** sit at each distribution substation along the loop. "The use of Ring Main Unit at all substations enables network operators to isolate any section of cable without loss of supply to any substation" (R15-06 §3.7.1(b), p.47). **read**
4. **Distribution substation types** (R15-06 §3.7.1, pp.47–48). **read**
   - The **package unit** is "the preferred type and commonly used substation in SEC". It "consists of Ring Main Unit, distribution transformer and Low Voltage Distribution Board combined in a single unit". Ratings are 500/1000/1500 kVA, 13.8/0.23/0.4 kV.
   - **Room substations** use a separate RMU, transformers and LV boards.
   - **Pole-mounted** transformers with an LV distribution cabinet serve rural areas.
   - **Conflict to note:** SEC's 2004 unit-substation spec says "The unit substation shall not be supplied with a medium voltage ring main unit. SEC shall provide and install the ring main unit at site, if needed" (R15-07 §4.2.1.1). So the procurement item is transformer + LV compartment, and the RMU is bought separately (R15-01/-02). **read**
5. **LV network.** SEC's documents say **"Distribution Cabinet"**, not "pillar". DPS §3.5.1 (p.37): "direct connection and connect through Distribution Cabinet are SEC Standards". 300 mm² Al XLPE runs from the substation to the D/C, then 185/70 mm² to customers. Maximum LV length is 250 m at 220 V and 420 m at 380 V (5 % drop). Cabinets are placed "between two plots" and "at the load centre" (§3.7.4). **read**
   - The term "LV distribution pillar" appears as "LVDP" in 38-SDMS-06 §5.2 (EFI mounted "on the LVDP") (R15-05). **read**; the expansion "LV distribution panel/pillar" is **judgment**.
6. **Bulk MV customers:** "Design of MV customers should be according the contracted load for customers less than 4 MVA". Above 4 MVA, supply is from the existing ring if capacity allows, or from a new single loop (R15-06 §2.5.2, p.36). SEC's metered RMU spec is "to be used for bulk loads" (R15-04 §1.0). **read**

### 1.3 What an RMU does in an open ring

- An RMU has two **ring switches** (loop in, loop out) and a **tee-off** to the local transformer. With the NOP open somewhere on the loop, each half is fed radially. After a cable fault the faulted section is isolated by opening the ring switches at both ends. Supply is then restored by closing the NOP (R15-06 §3.7.1(b) "isolate any section of cable without loss of supply to any substation"; detailed FPI-led procedure in [OP-05], see `07-operations-safety-reliability-planning.md` §2). **read**
- SEC wording for the ring switches: "Two (2) ring switches for through feed and one (1) circuit breaker for tee-off" (R15-01 §4.1.9, p.6). **read**

---

## 2. RMU functional units: definitions and standards

| Function | Definition / requirement | Source | Status |
|---|---|---|---|
| **Switch (load-break switch, LBS)**, IEC 62271-103 | IEV 441-14-10: "a mechanical switching device capable of making, carrying and breaking currents under normal circuit conditions … and also carrying for a specified time currents under specified abnormal circuit conditions such as those of short-circuit. NOTE A switch may be capable of making, but not breaking, short-circuit currents." | R15-15 cl. 2.1 (quoting IEV) | read |
| | IEC 62271-103 scope: "switches and switch-disconnectors for their switching function, having making and breaking current ratings … above 1 kV up to and including 52 kV". It covers "general, limited and special purpose switches". Classes M1/M2 (mechanical), E1/E2/E3 (electrical endurance), C1/C2 (capacitive) appear in the TOC. | R15-12 cl. 1, TOC 5.114–5.116 | read (preview); class contents snippet-only |
| | SEC: "LBS shall be **load breaking and fault-making** type … designed for interrupting full rated current, small inductive or capacitive currents involved in disconnecting of unloaded transformers and cables". Three positions **ON / OFF / Earth**. | R15-01 §5.2.1–5.2.2, p.7; R15-02 §4.4, p.5 | read |
| **Circuit breaker (CB)**, IEC 62271-100 | IEV 441-14-20: "capable of making, carrying and breaking currents under normal circuit conditions and also making, carrying for a specified time **and breaking** currents under specified abnormal circuit conditions such as those of short circuit". | R15-16 cl. 2.2.11 | read |
| | IEC 62271-100 scope: three-phase AC circuit-breakers, 50/60 Hz, above 1000 V. | R15-13 cl. 1 | read (preview) |
| | SEC tee-off CB: "designed for interrupting full rated fault current (21 kA for 1 second), and full fault making current". Opening is "by local manual trip button, by protective relay circuit and by remote tripping signal". Rated 200 A; duty cycle O-t1-CO-t2-CO; spring-charged mechanism. | R15-02 §4.5.1, p.6, data schedule p.17; R15-01 §5.3.1 + schedule p.21 | read |
| **Switch-fuse combination**, IEC 62271-105 | "The fuses are incorporated in order to extend the short-circuit breaking rating of the combination beyond that of the switch alone. They are fitted with strikers in order both to open automatically all three poles of the switch on the operation of a fuse and to achieve a correct operation at values of fault current above the minimum melting current but below the minimum breaking current of the fuses." | R15-10 Introduction | read |
| | For a solid short circuit on the transformer secondary terminals the TRV is very high, and "the switch in a combination may not be able to cope with" it. Fuses "shall be so chosen that they alone will deal with such a fault". So the **transfer current** must be less than that primary fault current (a formula in I_T, the transformer rated current, and Z, the % impedance; the formula is an image and was not extracted). | R15-10 §8.101.2 | read (formula NOT extracted) |
| **Earthing switch**, IEC 62271-102 | Classes: **E0** "without a short-circuit making capability"; **E1** "capability to withstand two short-circuit making operations"; **E2** (≤52 kV) five making operations. | R15-11 AMD1:2011 3.4.105.1–3; IS/IEC 2001 text | read |
| | SEC: "The earth switch contacts shall be designed to **close into a fault** and shall have the same short circuit capacity as the main contacts". Earthing-switch making current is 54.6 kA peak in Rev.03 and 50 kA in 2008. | R15-01 §5.2.2 + schedule p.20; R15-02 §4.4 + schedule p.16 | read |
| **Metal-enclosed switchgear**, IEC 62271-200 | "functional unit (of an assembly): part of metal-enclosed switchgear and controlgear comprising all the components of the main circuits and auxiliary circuits that contribute to the fulfilment of a single function" (3.103). Mandatory interlocks (5.11): no operating a disconnector unless the CB/switch is open; earthing switches whose making capacity is below the main circuit's peak withstand "should be interlocked". | R15-09 | read (OCR) |
| | SEC interlocks: (a) no direct ON→Earth or Earth→ON. (b) No opening the cable test cover unless the switch is in Earth. (e) No opening the cable box unless the switch is in Earth. (f) No switching ON with the cable-box cover open. Motorised units add (g) motor blocked if the handle is inserted and (h) motor blocked "if earth switch is on". | R15-01 §5.5 pp.9–10; R15-02 §4.8 pp.7–8 | read |
| | SEC: 4-side internal arc class "ALFR"; internal-arc test 21 kA 1 s at 13.8 kV. | R15-01 §5.1.5, §5.8.7 | read |
| **SF6 insulation, gas monitoring** | IEC 62271-1 defines **alarm pressure p_ae** ("at which a monitoring signal may be provided") and **minimum functional pressure p_me** ("at and above which rated characteristics … are maintained"). p_mm for operation "is often designated as interlocking pressure". | R15-08 cl. 3.6.5.3–3.6.5.6, p.19–20 | read |
| | IEC 62271-1 cl. 5.9: closed pressure systems with p_me **above 0.2 MPa absolute** "shall be provided with pressure (or density) monitoring devices". At or below 0.2 MPa abs, monitoring is "subject to agreement between manufacturer and user". | R15-08 cl. 5.9 | read |
| | SEC 32-SDMS-01 Rev.03: the gauge is temperature-compensated with **green/red** zones ("safe / not safe"), safe zone −10 to +50 °C, leakage <0.1 %/yr. | R15-01 §5.13, p.13 | read |
| | SEC 32-SDMS-04: green (safe) and red (not safe). "The unit shall continue to work safely even if the gas pressure inside the tank goes down to the atmospheric pressure." | R15-02 §4.16, p.10 | read |
| | **SEC 32-SDMS-13 (smart RMU), three stages.** Gauge "marked with 3 colored zones, **green (safe), yellow (alarm) and red (blocking)**". In red: "blocking all the electrical operation/tripping for both modes remote/local with sending alarming signals to the control center". Yellow LED = alarm, red LED = blocking. **"in the alarm stage the operation for closing shall be blocked."** The front LEDs: yellow = "going to low stage but still the operation could be"; red = "preventing any electrical operation locally or remotely". | R15-03 §4.1.6 p.5; §4.6.11 p.12 | read |
| **Voltage indication** (VPIS/VDIS) | IEC 62271-213:2021 "cancels and replaces" IEC 61243-5:1997 and IEC 62271-206:2011. The VDIS "is not intended to distinguish between voltage not present (i.e. U < 10 % of nominal voltage) and dead circuit state". "Dead circuit" comes from earthing, e.g. by an earthing switch. | R15-14 foreword + cl. 1 | read (preview) |
| | IEC 61958 (asked about): NOT FOUND in this round. SEC Rev.03 still cites **IEC 62271-206**. Its voltage indication uses capacitive dividers feeding front sockets, "an external lamp must be used to indicate live cables", and there is a phase-comparison facility. | R15-01 §5.1.6, p.7 | read |
| | 32-SDMS-04: neon indicators "powered by bushing type capacitive dividers" with "low voltage hot phasing facility". 32-SDMS-13: continuous indication (not push-button). | R15-02 §4.14; R15-03 §4.11 | read |
| **Fault passage / earth fault indicator** | SEC RMUs carry an FI "with automatic resetting, single-phase AC supply, split core type sensor as per SEC specification 38-SDMS-01". It is installed on the **left-hand line feeder**. | R15-01 §5.12, p.13; R15-02 §4.15 | read (38-SDMS-01 itself NOT FOUND) |
| | 38-SDMS-06 smart EFI: trip current **25/50 A selectable**; response <100 ms ±10 %; inrush restraint ≥300 ms. It auto-resets "with voltage only within the range of 10 to 30 seconds of restoration of supply". It has a modem for GSM/GPRS/3G/4G/NB-IoT/5G and a 10 h backup. | R15-05 §5.2.6–5.2.10, §5.3.1, p.7 | read |
| **Motor operating mechanism** | 32-SDMS-04: ring switches "motorized as well as manual"; geared motor; **24 V DC** from an auxiliary supply procured by SEC. Status contacts are "2NO + 2NC" for the ring switch and "1 C/O" for its earthing switch. | R15-02 §4.4, §4.18, p.11 | read |
| | 32-SDMS-13: LBS operation time max **3 s**; mechanisms "fully operated by DC voltage, AC not accepted". | R15-03 §4.3.3–4.3.4, §4.4.7 | read |
| **Local/remote selector** | "when the selector switch is in local position it shall block all the remote operations and vice versa", with lock-out/tag-out. Also a lock/unlock selector per unit. | R15-03 §4.4.2, §4.6.6–4.6.7 | read |
| | Padlocking of the "local / remote buttons" | R15-02 §4.6 | read |
| **Position indication colours (SEC)** | Indicator flags: ON = white on **red**; OFF = white on **green**; EARTH = black on **yellow**. Smart RMU LEDs: red = ON, green = OFF, yellow = earth. | R15-01 §5.4.1, p.8; R15-03 §4.3.3 | read |

---

## 3. Why the relay goes with the circuit breaker, not the LBS

**Sourced facts**
1. A switch "may be capable of making, but not breaking, short-circuit currents" (IEV 441-14-10 via R15-15). A circuit-breaker is defined by making, carrying "and breaking" short-circuit currents (IEV 441-14-20 via R15-16). **read**
2. SEC's tee-off chain is CB + relay + CT. The CB opens "by protective relay circuit" (R15-01 §5.3.1). The relay is "Self-powered protective relay with over-current and earth fault protection" on tee-off circuits (R15-02 §4.5.2, p.6). The relay "shall be powered through CTS in normal condition while it shall also be capable to work through its own source of supply as well in power off condition" (R15-02 App. 1.6, p.19). Relay and CTs are "supplied as one integrated package" (App. 2.8). **read**
3. Smart RMU: three bushing-mounted phase CTs "to cover cable termination faults"; CT 300-600/1, 5P15, 15 VA (R15-03 §4.5.4–4.5.8, pp.9–10). Tripping is by two paths: "Relay Trip Output Contact connected to CB Striker" and "Relay Output Contact connected to CB Tripping coil" (§4.5.9). The relay is "Dual Powered" (§4.5.1). **read**
4. SEC relay functions are **50/51, 50N/51N** (R15-02 Appendix title, p.19). Phase element IDMT "to coordinate with upstream IDMT and definite time delay relay", min pickup 0.1 In. Earth fault is definite time, 0.1–1.0 s (App. 2.3–2.4). Inrush restraint (2.1.3). **read**
5. Fuse-switch tee-offs: the fuses provide the short-circuit protection and their strikers trip all three switch poles (R15-10 Introduction). A combination "may be fitted with either an over-current release, or a shunt release" (same). **read**
6. Vendor application guidance:
   - ABB: "The switch-fuse combination offers optimal protection against short-circuits, while the circuit-breaker with relay option offers better protection against low overcurrents. Circuit-breaker with relay is recommended for installations with larger transformers" (R15-19 PDF p.8). **read**
   - Schneider "recommends circuit breakers for transformer protection instead of fuses". It cites easier setting, "Better discrimination with other MV and LV protection devices", and better performance for inrush, overload, low-magnitude phase faults and earth faults (R15-20 PDF p.35). VIP40/45 relays are "Energised by the CTs: no auxiliary power needed" (same page). **read**
   - ABB REJ603 is CT-powered "for applications where auxiliary power is not available … primarily used in ring main units" (R15-19 PDF p.81; also [PR-13]). **read**

**Judgment (not a sourced rule):** a relay drawn on an LBS would have nothing able to clear the fault it detects, because the LBS cannot break fault current. The relay only works if it trips a device rated to interrupt short-circuit current. One exception exists. A **release-operated** switch-fuse combination (IEC 62271-105 "over-current release" / "shunt release") lets a relay or release trip the switch for currents **below the take-over current**, and the fuses clear the higher currents (R15-10 §8.102.4 defines take-over current; **read**). A reviewer should therefore accept "relay on a fuse-switch" only when the fuse-switch has a defined take-over current. "Relay on a plain ring LBS" is always wrong.

---

## 4. How configurations are chosen

### 4.1 Configurations in SEC specifications (all **read**)

| Spec | Configurations | Tee-off |
|---|---|---|
| DPS 2004 (planning) | "two load break switches and one load break switch equipped with fuse", with earth fault indicator, non-extensible or extensible (R15-06 §3.7.1(b), p.47) | **fuse-switch** |
| 32-SDMS-04 (2008, motorised) | 2 ring + 1 CB; 3 ring + 1 CB; 2 ring + 2 CB, "according to manufacturer's type-tested configuration" (R15-02 §4.1, pp.4–5) | "Tee-off circuit protection shall be by circuit breaker" (§4.5) |
| 32-SDMS-01 Rev.03 (2022) | **LBS-CB-LBS** (3-way), **LBS-LBS-CB-LBS** (4-way), **LBS-CB-CB-LBS** (4-way). "All RMU configurations shall have the tee-off feeder(s) located at the middle." Labels 2L1T / 3L1T / 2L2T (R15-01 §4.1.9–4.1.10 p.6; §5.16 p.15) | CB only (§5.3; schedule "Tee-off: Circuit Breaker") |
| 32-SDMS-13 (2023, smart special use, 630 A) | 2L2CB (LBS1-CB2-CB1-LBS2), 3L1CB, **4L** (four LBS), **3L**, 2L+CB (R15-03 §4.1.1, p.5) | CB, or none (all-LBS switching points) |
| 32-SDMS-02 (2004, metered RMU for bulk loads) | "two load break switches and one circuit breaker. The circuit breaker panel shall be in the middle"; one extra LBS optional (R15-04 §4.1.1, p.4) | CB + metering VTs/CTs |
| 32-SDMS-11 Rev.1 (2021, automated RMU ≤36 kV, 13.8 and 33 kV) | NOT FOUND (only a Scribd snippet; content unread) (R15-22) | — |

**Ratings (SEC):** ring switch 400 A, 21 kA 1 s. CB 200 A. Making current 54.6 kA peak in Rev.03 (50 kA in 2008). Impulse withstand **110 kV** in Rev.03 (95 kV in 2008). Smart RMU 630 A at 55 °C ambient (R15-01 schedule pp.20–21; R15-02 pp.16–17; R15-03 §4.2.1). **read**

**Observation:** SEC's purchasing specs moved from a fuse-switch tee-off (DPS 2004) to **CB-only tee-offs** (2008 motorised and 2022 non-extensible). That the CB tee-off is now SEC's *only* standard is my reading of these two specs. Older fuse-switch RMUs may remain in service, but I found no public statement either way (**NOT FOUND**).

### 4.2 Fuse-switch vs circuit breaker for a transformer tee-off

- **SEC kVA limit for fuse vs CB: NOT FOUND.** No public SEC document gives one; the current SEC specs simply require a CB.
- ABB SafeRing/SafePlus: "The maximum size of distribution transformer which can be fed from a SafeRing/SafePlus switch-fuse module is **1600 kVA**. For higher rated transformers, we recommend our vacuum circuit-breaker module with CT's and protection relay" (R15-19 PDF p.74). Its fuse tables assume 120 % overload and inrush 12×In/100 ms (≤630 kVA) or 10×In/100 ms (>630 kVA) (PDF p.75). **read, vendor-specific**
- Schneider RM6 (24 kV): transformer protection "by a fuse-switch combination for transformers up to **2000 kVA**" and "by a circuit breaker with protection relay for transformers up to **8000 kVA**" (R15-20 PDF p.16). **read, vendor-specific**
- IEC 62271-105 criterion: choose fuses so the **transfer current < the primary current of a solid secondary-terminal fault** (R15-10 §8.101.2). The combination's short-circuit breaking current must be ≥ the prospective fault level (§8.101.1). **read**
- The SEC relay must be "Naturally quicker than the MV protection device immediately upstream" and "Naturally selective with the LV protection device" (R15-02 App. 2.1.1–2.1.2). **read**

### 4.3 Ring units, incomers, outgoing CBs, customers, second RMUs

- **Ring (incoming/outgoing) units are LBS** in every SEC configuration above. **read**
- **CB on a line/outgoing feeder.** Schneider lists "line protection with 630A circuit breakers" in RMUs "in order to limit the effects of a fault on the network" (R15-20 PDF p.17). Its "B" function is "network points with 630A disconnecting circuit breaker" and "D" is "transformer feeder 200A with disconnecting circuit breaker" (PDF pp.13, 28). SEC's smart RMU allows two CBs (2L2CB) and auto-reclose "in case of installation of SRMUs in Overhead Line Applications" (R15-03 §4.4.8). **read**
- **Customer/bulk supply:** SEC uses a **metered RMU** (2 LBS + 1 CB). It has VTs "at the feeder side of the circuit breaker for metering purpose" (13.8 kV/110 V, class 1), double-ratio CTs 400/200/5-5 A (5P10 protection, 0.5 metering) (R15-04 §4.15, p.10), and a **load management system**. That system alarms and then trips the breaker if the consumer exceeds the contracted kVA, with a peak-period minimum setting of 500 kVA (§4.14). The relay is "Self-powered, built-in AC with un-interrupted power supply" (§4.5, p.7). **read**
- **"Incomer CB vs outgoing CB" logic.** No public SEC rule was found (**NOT FOUND**). The following is **judgment**. In an open ring both ring units must pass load in either direction, so they are LBS. A CB is placed where a protection zone must start: transformer tee-off, customer outgoing, a spur to an OHL or a second RMU. The SEC App. 2.1.1 requirement that the RMU relay be faster than the upstream device is the selectivity condition. If the upstream feeder breaker's settings leave no time margin, an extra CB in series only adds confusion and does not add selectivity.
- **Metering unit:** RM6 offers "Mt" (MV metering) and "O" (cable connection) functions (R15-20 PDF p.13). SEC uses the metered RMU above. **read**

### 4.4 Reviewer checklist for a customer SLD

Each item says whether it rests on a source or on judgment.

| # | Mistake | Basis |
|---|---|---|
| 1 | Protection relay (50/51/50N/51N) drawn on a ring LBS | Switch cannot break short-circuit current (IEV 441-14-10, R15-15). SEC relays sit on the tee-off CB (R15-02 §4.5). **Sourced basis; checklist framing is judgment.** |
| 2 | Relay drawn with no CT or no trip path (trip coil/striker) | SEC requires CTs + relay as one package, and trip via striker and coil (R15-02 App. 2.8; R15-03 §4.5.9). **Sourced** |
| 3 | Fuse-switch tee-off on a transformer larger than the manufacturer's fuse range | Vendor limits 1600 kVA (ABB) / 2000 kVA (Schneider) (R15-19, R15-20). **Sourced (vendor-specific); no SEC limit found.** |
| 4 | Fuse-switch tee-off at all on a new SEC RMU | SEC 32-SDMS-01 Rev.03 and -04 specify CB tee-off (R15-01 §5.3; R15-02 §4.5). **Sourced for SEC-standard RMUs** (customer-owned private RMUs may follow other rules: NOT FOUND) |
| 5 | No earthing switch on a cable circuit (ring or tee-off) | SEC: three positions ON/OFF/Earth on ring switches; CB tee-off has its own earthing switch (R15-01 §5.2.2, §5.3.1). **Sourced** |
| 6 | Earthing switch without fault-making rating (class E0) where SEC demands close-onto-fault | R15-01 §5.2.2; R15-11 classes. **Sourced** |
| 7 | CB placed where selectivity with the upstream grid-station breaker is impossible | SEC App. 2.1.1 "quicker than the MV protection device immediately upstream" (R15-02). **Sourced requirement; how to judge "impossible" is judgment** |
| 8 | Tee-off not in the middle of the RMU | R15-01 §4.1.10. **Sourced (SEC layout rule)** |
| 9 | Metering VT on the wrong side, or no CT shorting/VT disconnection terminals | R15-04 §4.15–4.16. **Sourced** |
| 10 | Relay not suited to the system earthing | "Suitable for solidly / low resistance grounded system" (R15-02 App. 2.5.2). **Sourced** |
| 11 | No FPI/EFI on the RMU | R15-01 §5.12 (one per unit). **Sourced** |
| 12 | Interlocks missing on the SLD/BOM (cable box, test plugs, motor vs handle) | R15-01 §5.5; R15-02 §4.8. **Sourced** |

---

## 5. RTU / SCADA interface for distribution-automation RMUs

### 5.1 SEC 32-SDMS-13 point list (the best public SEC list found; **read**, R15-03 §5.1.1–5.1.2, pp.20–21)

**Status information (Digital Input):**

| Point | Type |
|---|---|
| Close / Open (per circuit) | Double point |
| Earth (per circuit) | Single point |
| Lock / Unlock (per circuit) | Single point |
| Local / Remote (per RMU) | Double point |
| Gas Pressure (per RMU) | Single point |
| Battery Status (per RMU) | Single point |
| Control Power Fail (per RMU) | Single point |
| Door Open (per RMU) | Single point |
| Relay Fail / Healthy | Single point |
| Protection Relay operated / Normal | Single point |

**Control signal (Digital Output):** Close / Open.

**Analog inputs:** phase-to-ground voltage (A, B, C) from all voltage sensors; phase current (A, B, C, N) from all current sensors. Voltages go to SCADA/DMS as phase-to-phase, plus calculated P, Q and power factor.

**Other points wired to the RTU elsewhere in the same spec (read):**
- EFI "shall communicate with RTU", with a contact "for remote monitoring" (§4.12).
- "All the alarms related to Charger & battery shall be wired to the RTU" (§4.13.16).
- Relay DC loop supervised by a DC supervision relay "with alarming contact coupling with the RTU" (§4.5.3).
- Relay watchdog and segregated phase/earth-fault operated signals go "via Hard-wired Connection & Serial Communication" (§4.5.2).
- SF6 red-stage alarm is sent "to the control center" (§4.1.6).

**Not in the list above:**
- An FPI reset command (DO): NOT FOUND in SEC text. SEC EFIs auto-reset on voltage return (R15-05 §5.2.6) and have a manual reset button (§5.2.12).
- Motor-supply fail as a separate point: NOT FOUND. SDMS-13's nearest point is "Control Power Fail".
- The full Appendix 2 I/O database is an image and was not extracted.

**Command handling (read, §5.1.4–5.1.7):**
- Operation "within three (3) seconds" excluding transmission.
- DIs time-stamped to **1 ms**.
- "Select-and-execute sequence"; "No more than one control point shall be selected at any given time"; no commands during RTU power-up/down.
- In "local control" the RTU outputs can be tested "without activating the field device".
- Output pulse adjustable 0.1–3 s.

**Older SEC spec (2008):** position contacts "2NO + 2NC" (ring switch) and "1 C/O" (earthing switch), "completely wired up to a terminal block" for DAS (R15-02 §4.18). **read**

### 5.2 The perspective inversion

SEC's own table labels RMU **status** as **"Status information (Digital Input)"** and the **command** as **"Control signal (Digital Output)"** (R15-03 §5.1.1). Both are named from the RTU's side. **read**

The game can teach it this way: a switch position leaves the RMU as a contact, enters the RTU as a DI, and is sent up to SCADA. A SCADA command comes down, leaves the RTU as a DO, and drives the RMU motor or coil. The wording is **judgment**; the labels are sourced.

### 5.3 Protocols and communications (read, R15-03 §4.5.1, §5.1.8)

- RTU protocols: **IEC 60870-5-101/104, IEC 61850, DNP3.0 serial and Ethernet, Modbus RTU and TCP**. Type tests: 101, 104, 61850, DNP3 "KEMA Test or equivalent", and **IEC 62351** cyber-security certification.
- Relay rear port: IEC 60870-5-103/104 or DNP 3.0.
- Media: 2G (GSM, GPRS, EDGE, CDMA) / 3G / 4G (LTE) / 5G; fibre optics; Wi-Fi; NB-IoT; narrowband/broadband PLC; UHF/VHF; mesh wireless.
- Ports: two Ethernet, two RS232, a maintenance port and a local-access port. The RTU must be "multi-center multi-protocol".
- Battery backs up "monitoring, communication and operation of the RTU for **12 hours** without AC source" (§4.13.8).

The control system is described as "ADMS system includes standard SCADA and **FLISR** functionality" (§5.1). **read**

### 5.4 Automatic transfer / changeover (read)

- **Source ATS (network level).** SEC's smart RMU ATS "will be installed in a separated patch panel". It "will manage the sources change over between a multiple source from multiple RMUs, in the same area" (R15-03 §4.1.22, p.7). Appendix 1 (pp.42–43) adds:
  - the logic runs in a digital **BCU (IED)**; "PLC controller is rejected";
  - an ATS enable/disable selector with alarm contact; "ATS BCU shall be accepted to be disabled through local enable/disable switch or through a remote command from the RTU";
  - LEDs for ATS faulty / blocked / disabled;
  - "final requested ATS logic will be provided to the vendor … during … manufacturing stage", so **the actual transfer logic is not public (NOT FOUND)**.
- **Auxiliary-supply changeover.** The RMU's own CPT is the priority supply. If it fails, "the changeover system shall be transfer to the external power supply" (R15-03 §4.1.12, §4.13.1).
- Vendor example: the Schneider Flair 23DM FPI with voltage detection is "Ideal for use with an Automatic Transfert of Source System" (R15-20 PDF p.44). **read**

---

## 6. Reading a single-line diagram

### 6.1 IEC symbols (IEC 617-7:1983 via IS 12032 Part 7; pages viewed as images, **read**, R15-17)

Qualifying symbols are placed on the fixed-contact end of a switch symbol (p.4):

| No. | Qualifier | Meaning |
|---|---|---|
| 07-01-01 | small semicircle | contactor function |
| 07-01-02 | **×** (cross) | **circuit-breaker function** |
| 07-01-03 | **—** (bar) | **disconnector (isolator) function** |
| 07-01-04 | bar with small semicircle below | **switch-disconnector function** |
| 07-01-05 | filled square | automatic release function |

Complete symbols (p.20, p.32):

| No. | Device | How it is drawn |
|---|---|---|
| 07-13-01 | Switch (mechanical) | plain inclined make contact (07-02-01) |
| 07-13-05 | **Circuit breaker** | inclined contact with × on the fixed end |
| 07-13-06 | **Disconnector (isolator)** | inclined contact with a bar |
| 07-13-08 | **Switch-disconnector** (on-load isolating switch), the usual RMU ring switch | bar + semicircle |
| 07-13-09 | Switch-disconnector with automatic release | 07-13-08 + filled square |
| 07-21-06 | Three-phase switch with automatic release by any striker fuse | — |
| 07-21-07 | **Fuse-switch** | — |
| 07-21-08 | Fuse-disconnector | — |
| 07-21-09 | **Fuse switch-disconnector** | — |

- CT is IEC 617-6 **06-09-10/-11** and 06-13-xx variants; VT is **06-13-01** (R15-18, names read, shapes not inspected). Earth, general symbol, is **02-15-01** (R15-18). **read (names/numbers)**
- The current IEC 60617 database renumbers the symbols as S-numbers. For example, S00219 is the circuit-breaker function (formerly 07-01-02) (R15-23). **snippet-only**
- Busbar and cable SLD conventions: NOT FOUND as a specific IEC 617 entry in this round. In practice a busbar is a thick line and a cable a thin line; that is **judgment**.
- IEC 617-7 (1983) has been withdrawn in India and superseded (BIS listing, snippet-only). The function qualifiers (× / bar / bar+semicircle) are still the ones drawn on SLDs. That last point is **judgment**.

### 6.2 ANSI device numbers (IEEE C37.2)

- 50 "Instantaneous Overcurrent Relay"; 51 "AC Time Overcurrent Relay"; 52 "AC Circuit Breaker"; 86 "Lock-Out Relay"; 89 "Line Switch". "suffix N is used if the device is connected to a Neutral wire" (R15-21, **read, secondary**).
- SEC uses the same notation: "(50/51,50N/51N) for RMUs" (R15-02 Appendix title). **read**

---

## 7. NOT FOUND (open items)

1. Official SEC copy and content of **32-SDMS-11** (automated RMU ≤36 kV) and **32-SDMS-12** (smart metered RMU). The se.com.sa link 115B7FDA… returned HTML/404.
2. **DPMS-02** ("Complete Protection IED Specifications & CTs for Automatic RMU"), referenced by R15-01 §5.3.2 and R15-03; and **DES-P04** relay setting guidelines.
3. **38-SDMS-01** (the FI spec referenced by the RMU specs).
4. Any SEC transformer-kVA limit for fuse-switch vs CB tee-off.
5. SEC rule for "incomer CB vs outgoing CB".
6. SF6 pressure values (bar) for SEC's yellow/red stages. SEC gives colours, not numbers. See [S-34] for one vendor's 1.4 bar abs fill.
7. IEC 61958 (old VPIS standard) text.
8. Text of the IEV 441-14-11 earthing-switch definition (Electropedia returned 403).
9. Busbar/cable symbol numbers in IEC 617.
10. The smart RMU ATS logic (SEC supplies it to the vendor privately) and the Appendix 2 I/O database (an image).

---

## Facts for the game

1. SEC's medium voltages are 33 kV and 13.8 kV as standard, with 34.5 kV and 11 kV also in use; 69 kV is excluded from MV planning. Source: R15-06 §2.1 p.21. [verified]
2. Transmission levels in the Grid Code are 110, 115, 132, 230 and 380 kV. Source: [KSA-03] §2.4.3. [verified]
3. SEC's preferred feeder layout is a single open loop between two grid stations, operated radially with a normally-open point. Source: R15-06 §2.2.3–2.2.5. [verified]
4. "The use of Ring Main Unit at all substations enables network operators to isolate any section of cable without loss of supply to any substation." Source: R15-06 §3.7.1(b). [verified]
5. The package unit substation (RMU + transformer + LV board) is SEC's preferred substation, at 500/1000/1500 kVA, 13.8/0.4 kV. Source: R15-06 §3.7.1(a). [verified]
6. SEC's LV network uses distribution cabinets fed by 300 mm² Al cable from the substation. Source: R15-06 §3.5.1. [verified]
7. A load-break switch can make a short-circuit current but cannot break it. Source: IEV 441-14-10 via R15-15. [verified]
8. A circuit breaker can make, carry **and break** short-circuit current. Source: IEV 441-14-20 via R15-16. [verified]
9. SEC ring switches have three positions: ON, OFF and Earth. Source: R15-01 §5.2.2. [verified]
10. SEC earth switches must be able to close onto a fault with the same short-circuit capacity as the main contacts. Source: R15-01 §5.2.2. [verified]
11. Earthing switch class E0 has no short-circuit making capability; E1 withstands 2 making operations; E2 (≤52 kV) withstands 5. Source: R15-11. [verified]
12. Current SEC RMUs (32-SDMS-01 Rev.03, 2022) use LBS-CB-LBS, LBS-LBS-CB-LBS or LBS-CB-CB-LBS, with the tee-off in the middle. Source: R15-01 §4.1.9–4.1.10. [verified]
13. SEC's 2004 planning standard described the RMU tee-off as a fused load-break switch; SEC's 2008 and 2022 RMU specs require a circuit breaker. Sources: R15-06 §3.7.1(b); R15-02 §4.5; R15-01 §5.3. [verified]
14. SEC RMU ratings: ring switches 400 A, tee-off CB 200 A, 21 kA for 1 s, 13.8 kV service / 17.5 kV max, 60 Hz. Source: R15-01 data schedule pp.20–21. [verified]
15. The RMU tee-off relay is self-powered from its CTs and provides overcurrent and earth-fault protection (50/51, 50N/51N). Source: R15-02 §4.5.2 and Appendix. [verified]
16. The SEC RMU relay must be faster than the protection immediately upstream and selective with the LV protection. Source: R15-02 App. 2.1.1–2.1.2. [verified]
17. In a fuse-switch, a blown fuse's striker opens all three poles of the switch. Source: R15-10 Introduction. [verified]
18. One vendor limits its RMU fuse-switch to transformers up to 1600 kVA and recommends a CB with relay above that. Source: R15-19 PDF p.74. [verified, vendor-specific]
19. Another vendor quotes fuse-switch up to 2000 kVA and CB with relay up to 8000 kVA. Source: R15-20 PDF p.16. [verified, vendor-specific]
20. A relay drawn on a ring LBS is a design error, because nothing in that path can break the fault current. Basis: facts 7–8. [assumption: engineering judgment]
21. SEC's smart RMU SF6 gauge has three zones: green safe, yellow alarm (closing blocked), red blocking (all electrical operation and tripping blocked, local and remote). Source: R15-03 §4.1.6, §4.6.11. [verified]
22. IEC 62271-1 defines an "alarm pressure" (signal given) and a "minimum functional pressure" (below it, ratings are no longer guaranteed). Source: R15-08 cl. 3.6.5. [verified]
23. A voltage indicator lamp shows presence of voltage. It is not proof of a dead circuit; earthing gives the dead state. Source: R15-14 cl. 1; [OP-08] §10.5.6. [verified]
24. SEC interlocks prevent switching directly from ON to Earth, and prevent opening a cable box unless the circuit is earthed. Source: R15-01 §5.5. [verified]
25. A motorised SEC RMU blocks its motor if the manual handle is inserted or the earth switch is on. Source: R15-02 §4.8(g)(h). [verified]
26. In "Local", the RMU blocks all remote commands, and vice versa. Source: R15-03 §4.4.2. [verified]
27. To the RTU, an RMU's open/closed status is a **digital input**, and a SCADA open/close command is a **digital output**. Source: R15-03 §5.1.1. [verified]
28. SEC smart-RMU RTU inputs include: open/close per circuit, earth, lock/unlock, local/remote, gas pressure, battery, control power fail, door open, relay fail and relay operated. Source: R15-03 §5.1.1. [verified]
29. RTU analog inputs are phase voltages and phase plus neutral currents; P, Q and power factor are calculated. Source: R15-03 §5.1.2. [verified]
30. RTU commands use select-before-execute, only one point may be selected at a time, and they must act within 3 s. Source: R15-03 §5.1.4–5.1.6. [verified]
31. SEC RTUs must speak IEC 60870-5-101/104, IEC 61850, DNP3 and Modbus, over GPRS/3G/4G/5G, fibre and other media. Source: R15-03 §5.1.8. [verified]
32. The smart RMU battery must keep the RTU monitoring, communicating and operating for 12 h without AC. Source: R15-03 §4.13.8. [verified]
33. SEC smart earth fault indicators trip at 25 or 50 A (selectable) in under 100 ms and reset automatically 10–30 s after supply returns. Source: R15-05 §5.2.6, §5.2.10. [verified]
34. SEC RMUs fit the fault indicator on the left-hand line feeder. Source: R15-01 §5.12.2. [verified]
35. Bulk customers get a metered RMU (2 LBS + 1 CB) whose load-management system can alarm and then trip if the contracted kVA is exceeded. Source: R15-04 §4.1.1, §4.14. [verified]
36. SEC smart RMUs can be paired with a separate ATS panel. Its logic runs in a bay control IED (PLCs rejected) and can be disabled locally or remotely. Source: R15-03 §4.1.22, App. 1. [verified]
37. On an IEC SLD: × on the contact = circuit breaker; bar = disconnector; bar + small semicircle = switch-disconnector (load-break switch). Source: R15-17 (IEC 617-7 07-01-02/03/04, 07-13-05/06/08). [verified]
38. ANSI 50 = instantaneous overcurrent, 51 = time overcurrent, 52 = AC circuit breaker; suffix N = neutral/earth. Source: R15-21. [snippet] (secondary summary, read)
39. SEC RMU position flags: ON white on red, OFF white on green, EARTH black on yellow. Source: R15-01 §5.4.1. [verified]
40. A reviewer should reject a CB on an SLD if its relay cannot be set faster than the upstream grid-station feeder breaker. Basis: R15-02 App. 2.1.1 (requirement). [assumption: how to judge it is engineering judgment]
