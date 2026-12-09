# Trigonometry

<p class="part-intro">Trigonometry connects angles with lengths. It starts with right triangles (SOH-CAH-TOA) and extends to any angle using the unit circle.</p>

## Angles, Radians and the Unit Circle

### Angles in standard position

An angle is in **standard position** when its vertex is at the origin and its **initial side** lies along the positive x-axis. Turning **counterclockwise** gives a positive angle; **clockwise** gives a negative one. Angles that share a terminal side are **coterminal**; they differ by multiples of $360°$: $30°$, $390°$ and $-330°$ are coterminal.

### Radians

A **radian** is the angle that cuts off an arc equal in length to the radius. A full circle is $2\pi$ radians.

<div class="box key">

$$360° = 2\pi \text{ rad} \qquad 180° = \pi \text{ rad}$$

- Degrees to radians: multiply by $\dfrac{\pi}{180°}$. $\;60° = \dfrac{\pi}{3}$, $\;135° = \dfrac{3\pi}{4}$.
- Radians to degrees: multiply by $\dfrac{180°}{\pi}$. $\;\dfrac{5\pi}{6} = 150°$, $\;2 \text{ rad} \approx 114.6°$.
- If no degree symbol is written, the angle is in radians.

</div>

| Degrees | 0° | 30° | 45° | 60° | 90° | 120° | 135° | 150° | 180° | 270° | 360° |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Radians | 0 | $\frac{\pi}{6}$ | $\frac{\pi}{4}$ | $\frac{\pi}{3}$ | $\frac{\pi}{2}$ | $\frac{2\pi}{3}$ | $\frac{3\pi}{4}$ | $\frac{5\pi}{6}$ | $\pi$ | $\frac{3\pi}{2}$ | $2\pi$ |

### The unit circle

The **unit circle** has radius 1 and center at the origin. For an angle $\theta$ in standard position, its terminal side meets the unit circle at the point $(\cos\theta, \sin\theta)$. So **cosine is the x-coordinate and sine is the y-coordinate**.

<div class="fig">
<svg viewBox="0 0 370 300" width="350"><line x1="20" y1="150" x2="285" y2="150" stroke="#1b2233" stroke-width="1.4"/><line x1="150" y1="285" x2="150" y2="15" stroke="#1b2233" stroke-width="1.4"/><circle cx="150" cy="150" r="110" fill="none" stroke="#1b2233" stroke-width="2"/><g stroke="#2f5fd0" stroke-width="1.3" stroke-dasharray="3 3"><line x1="150" y1="150" x2="245.3" y2="95"/><line x1="150" y1="150" x2="227.8" y2="72.2"/><line x1="150" y1="150" x2="205" y2="54.7"/></g><g fill="#2f5fd0"><circle cx="245.3" cy="95" r="3.5"/><circle cx="227.8" cy="72.2" r="3.5"/><circle cx="205" cy="54.7" r="3.5"/><circle cx="260" cy="150" r="3.5"/><circle cx="150" cy="40" r="3.5"/><circle cx="40" cy="150" r="3.5"/><circle cx="150" cy="260" r="3.5"/></g><g font-family="Segoe UI, Arial" font-size="10.5" fill="#1b2233"><text x="250" y="96">30°: (√3/2, 1/2)</text><text x="232" y="68">45°: (√2/2, √2/2)</text><text x="208" y="46">60°: (1/2, √3/2)</text><text x="264" y="166">(1, 0)</text><text x="156" y="34">90°: (0, 1)</text><text x="22" y="166">(−1, 0)</text><text x="156" y="276">(0, −1)</text></g></svg>
<div class="cap">Key points on the unit circle in Quadrant I. Other quadrants mirror these with sign changes.</div>
</div>

### Reference angles and signs

The **reference angle** is the acute angle between the terminal side and the **x-axis**. Every trig value of an angle equals the value of its reference angle, with a sign that depends on the quadrant.

<div class="box key">

| Quadrant | Angle range | Reference angle | Positive functions |
|---|---|---|---|
| I | $0°$ to $90°$ | $\theta$ | **All** |
| II | $90°$ to $180°$ | $180° - \theta$ | **Sine** (and cosecant) |
| III | $180°$ to $270°$ | $\theta - 180°$ | **Tangent** (and cotangent) |
| IV | $270°$ to $360°$ | $360° - \theta$ | **Cosine** (and secant) |

Memory aid: **All Students Take Calculus**, going counterclockwise from Quadrant I.

</div>

<div class="box example">

**Example 1.** Evaluate $\sin 150°$, $\cos 225°$, $\tan 300°$ and $\cos \pi$.

**Solution.**
- $150°$ is in Quadrant II (sine positive), reference angle $30°$: $\sin 150° = \sin 30° = $ **$\frac{1}{2}$**.
- $225°$ is in Quadrant III (cosine negative), reference $45°$: **$-\frac{\sqrt{2}}{2}$**.
- $300°$ is in Quadrant IV (tangent negative), reference $60°$: **$-\sqrt{3}$**.
- $\pi = 180°$ is the point $(-1, 0)$: $\cos\pi = $ **$-1$**.

</div>

<div class="box try">

**Try it**

1. Convert $210°$ and $-45°$ to radians, and $\frac{7\pi}{4}$ and $\frac{\pi}{12}$ to degrees.
2. Give a positive and a negative angle coterminal with $100°$.
3. Find the reference angle of $250°$ and of $\frac{5\pi}{3}$.
4. Evaluate $\sin 240°$, $\cos 330°$, $\tan 135°$ and $\sin\frac{3\pi}{2}$.
5. In which quadrant is $\theta$ if $\sin\theta < 0$ and $\tan\theta > 0$?

</div>

<div class="answers">

**Answers.** 1. $\frac{7\pi}{6}$; $-\frac{\pi}{4}$; $315°$; $15°$. 2. $460°$ and $-260°$ (others possible). 3. $70°$; $\frac{\pi}{3}$ ($60°$). 4. $-\frac{\sqrt{3}}{2}$; $\frac{\sqrt{3}}{2}$; $-1$; $-1$. 5. Quadrant III.

</div>

## Right Triangle Trigonometry

### The six ratios

For an acute angle $A$ in a right triangle, name the sides from $A$'s point of view: the **opposite** side (across from $A$), the **adjacent** side (next to $A$, not the hypotenuse) and the **hypotenuse**.

<div class="fig">
<svg viewBox="0 0 280 160" width="260"><path d="M30 135H230V25Z" fill="none" stroke="#1b2233" stroke-width="2"/><path d="M220 135V125H230" fill="none" stroke="#1b2233" stroke-width="1.2"/><path d="M62 135A32 32 0 0 0 58 121" fill="none" stroke="#2f5fd0" stroke-width="1.6"/><g font-family="Segoe UI, Arial" font-size="12" fill="#1b2233"><text x="66" y="128" fill="#2f5fd0" font-weight="bold">A</text><text x="110" y="152">adjacent</text><text x="236" y="84">opposite</text><text x="96" y="70">hypotenuse</text></g></svg>
</div>

<div class="box key">

$$\sin A = \frac{\text{opposite}}{\text{hypotenuse}} \qquad \cos A = \frac{\text{adjacent}}{\text{hypotenuse}} \qquad \tan A = \frac{\text{opposite}}{\text{adjacent}}$$

Memory aid: **SOH-CAH-TOA**. The reciprocals:
$$\csc A = \frac{1}{\sin A} = \frac{\text{hyp}}{\text{opp}} \qquad \sec A = \frac{1}{\cos A} = \frac{\text{hyp}}{\text{adj}} \qquad \cot A = \frac{1}{\tan A} = \frac{\text{adj}}{\text{opp}}$$

**Cofunctions:** $\sin A = \cos(90° - A)$ and $\tan A = \cot(90° - A)$.

</div>

### Special angle values

From the 30-60-90 and 45-45-90 triangles:

<div class="box key">

| $\theta$ | $0°$ | $30°$ | $45°$ | $60°$ | $90°$ |
|---|---|---|---|---|---|
| $\sin\theta$ | 0 | $\frac{1}{2}$ | $\frac{\sqrt{2}}{2}$ | $\frac{\sqrt{3}}{2}$ | 1 |
| $\cos\theta$ | 1 | $\frac{\sqrt{3}}{2}$ | $\frac{\sqrt{2}}{2}$ | $\frac{1}{2}$ | 0 |
| $\tan\theta$ | 0 | $\frac{\sqrt{3}}{3}$ | 1 | $\sqrt{3}$ | undefined |

</div>

<div class="box tip">

**Memorize one row.** The sines of $0°, 30°, 45°, 60°, 90°$ are $\frac{\sqrt{0}}{2}, \frac{\sqrt{1}}{2}, \frac{\sqrt{2}}{2}, \frac{\sqrt{3}}{2}, \frac{\sqrt{4}}{2}$. Cosines are the same list backwards. Tangent is sine divided by cosine.

</div>

<div class="box example">

**Example 1.** In a right triangle, $\sin A = \frac{3}{5}$ and $A$ is acute. Find $\cos A$, $\tan A$ and $\sec A$.

**Solution.** Opposite 3, hypotenuse 5, so the adjacent side is 4 (a 3-4-5 triangle). $\cos A = $ **$\frac{4}{5}$**, $\tan A = $ **$\frac{3}{4}$**, $\sec A = $ **$\frac{5}{4}$**.

</div>

### Solving right triangles

To **solve** a triangle is to find all its sides and angles. Choose the ratio that links what you know with what you want.

<div class="box example">

**Example 2.** A right triangle has hypotenuse 10 and an acute angle of $30°$. Find the legs.

**Solution.** Opposite $= 10\sin 30° = $ **5**; adjacent $= 10\cos 30° = $ **$5\sqrt{3}$**.

</div>

### Angles of elevation and depression

The **angle of elevation** is measured **up** from the horizontal to something above you; the **angle of depression** is measured **down** from the horizontal to something below. They are equal (alternate interior angles).

<div class="box example">

**Example 3.** From a point 50 m from the foot of a tower, the angle of elevation of its top is $60°$. How tall is the tower? From the top of a 30-m lighthouse, the angle of depression of a boat is $30°$. How far is the boat from the lighthouse?

**Solution.** $\tan 60° = \frac{h}{50}$, so $h = 50\sqrt{3} \approx $ **86.6 m**. For the boat: $\tan 30° = \frac{30}{d}$, so $d = \frac{30}{\tan 30°} = 30\sqrt{3} \approx $ **52 m**.

</div>

<div class="box try">

**Try it**

1. In a right triangle with legs 5 and 12, find all six trig ratios of the angle opposite the side 5.
2. Evaluate $\sin 60° \cos 30° + \cos 60° \sin 30°$ and $\tan^2 45° + \cos^2 60°$.
3. A ladder makes a $60°$ angle with the ground and reaches 6 m up a wall. How long is the ladder?
4. A kite string 80 m long makes a $30°$ angle with the ground. How high is the kite?
5. If $\cos A = \sin 35°$, what is the acute angle $A$?

</div>

<div class="answers">

**Answers.** 1. Hypotenuse 13: $\sin = \frac{5}{13}$, $\cos = \frac{12}{13}$, $\tan = \frac{5}{12}$, $\csc = \frac{13}{5}$, $\sec = \frac{13}{12}$, $\cot = \frac{12}{5}$. 2. $\frac{3}{4} + \frac{1}{4} = 1$; $1 + \frac{1}{4} = \frac{5}{4}$. 3. $\frac{6}{\sin 60°} = \frac{12}{\sqrt{3}} = 4\sqrt{3} \approx 6.93$ m. 4. $80\sin 30° = 40$ m. 5. $55°$.

</div>

## Trigonometric Functions and Identities

### Any angle

If the terminal side of $\theta$ passes through the point $(x, y)$, let $r = \sqrt{x^2 + y^2}$ (always positive). Then:

<div class="box key">

$$\sin\theta = \frac{y}{r} \quad \cos\theta = \frac{x}{r} \quad \tan\theta = \frac{y}{x} \quad \csc\theta = \frac{r}{y} \quad \sec\theta = \frac{r}{x} \quad \cot\theta = \frac{x}{y}$$

</div>

<div class="box warn">

Check your own notes: cosine is $\frac{x}{r}$ and secant is $\frac{r}{x}$. A common copying error writes them the other way round.

</div>

<div class="box example">

**Example 1.** The terminal side of $\theta$ passes through $(-3, 4)$. Find the six functions.

**Solution.** $r = \sqrt{9 + 16} = 5$. $\sin\theta = \frac{4}{5}$, $\cos\theta = -\frac{3}{5}$, $\tan\theta = -\frac{4}{3}$, $\csc\theta = \frac{5}{4}$, $\sec\theta = -\frac{5}{3}$, $\cot\theta = -\frac{3}{4}$.

</div>

### Identities

An **identity** is true for every angle where both sides are defined.

<div class="box key">

| Type | Identities |
|---|---|
| Reciprocal | $\csc\theta = \frac{1}{\sin\theta}$, $\;\sec\theta = \frac{1}{\cos\theta}$, $\;\cot\theta = \frac{1}{\tan\theta}$ |
| Quotient | $\tan\theta = \frac{\sin\theta}{\cos\theta}$, $\;\cot\theta = \frac{\cos\theta}{\sin\theta}$ |
| Pythagorean | $\sin^2\theta + \cos^2\theta = 1$, $\;1 + \tan^2\theta = \sec^2\theta$, $\;1 + \cot^2\theta = \csc^2\theta$ |
| Negative angle | $\sin(-\theta) = -\sin\theta$, $\;\cos(-\theta) = \cos\theta$, $\;\tan(-\theta) = -\tan\theta$ |
| Sum and difference | $\sin(A \pm B) = \sin A\cos B \pm \cos A\sin B$; $\;\cos(A \pm B) = \cos A\cos B \mp \sin A\sin B$ |
| Double angle | $\sin 2\theta = 2\sin\theta\cos\theta$; $\;\cos 2\theta = \cos^2\theta - \sin^2\theta = 1 - 2\sin^2\theta = 2\cos^2\theta - 1$ |

</div>

<div class="box example">

**Example 2.** Simplify $\sin\theta\cot\theta$ and $\dfrac{1 - \cos^2\theta}{\sin\theta}$. Find the exact value of $\sin 75°$.

**Solution.** $\sin\theta \cdot \frac{\cos\theta}{\sin\theta} = $ **$\cos\theta$**. $\frac{\sin^2\theta}{\sin\theta} = $ **$\sin\theta$**. And $\sin 75° = \sin(45° + 30°) = \frac{\sqrt{2}}{2} \cdot \frac{\sqrt{3}}{2} + \frac{\sqrt{2}}{2} \cdot \frac{1}{2} = $ **$\frac{\sqrt{6} + \sqrt{2}}{4}$**.

</div>

### Graphs of sine, cosine and tangent

<div class="fig">
<svg viewBox="0 0 440 150" width="420"><line x1="20" y1="75" x2="430" y2="75" stroke="#1b2233" stroke-width="1.2"/><line x1="30" y1="10" x2="30" y2="140" stroke="#1b2233" stroke-width="1.2"/><path d="M30 75 C 60 75, 75 25, 105 25 C 135 25, 150 75, 180 75 C 210 75, 225 125, 255 125 C 285 125, 300 75, 330 75" fill="none" stroke="#2f5fd0" stroke-width="2.2"/><path d="M30 25 C 60 25, 75 75, 105 75 C 135 75, 150 125, 180 125 C 210 125, 225 75, 255 75 C 285 75, 300 25, 330 25" fill="none" stroke="#b42335" stroke-width="2" stroke-dasharray="6 4"/><g font-family="Segoe UI, Arial" font-size="10.5" fill="#1b2233"><text x="100" y="90">π/2</text><text x="176" y="90">π</text><text x="245" y="90">3π/2</text><text x="324" y="90">2π</text><text x="14" y="29">1</text><text x="10" y="129">−1</text><text x="338" y="30" fill="#b42335">cos x</text><text x="338" y="70" fill="#2f5fd0">sin x</text></g></svg>
<div class="cap">One period of y = sin x (solid) and y = cos x (dashed).</div>
</div>

<div class="box key">

- $y = \sin x$ and $y = \cos x$ have **period** $2\pi$ ($360°$) and **amplitude** 1; their range is $-1 \le y \le 1$.
- For $y = A\sin(Bx)$ or $y = A\cos(Bx)$: amplitude $|A|$, period $\dfrac{2\pi}{B}$.
- $y = \tan x$ has period $\pi$ and vertical asymptotes at $x = \frac{\pi}{2} + k\pi$.

</div>

Example: $y = 3\sin 2x$ has amplitude 3 and period $\frac{2\pi}{2} = \pi$.

### Solving basic trig equations

<div class="box example">

**Example 3.** Solve $2\sin x - 1 = 0$ for $0° \le x < 360°$.

**Solution.** $\sin x = \frac{1}{2}$. Sine is positive in Quadrants I and II, with reference angle $30°$: **$x = 30°$ or $x = 150°$**.

</div>

<div class="box try">

**Try it**

1. The terminal side of $\theta$ passes through $(5, -12)$. Find $\sin\theta$, $\cos\theta$ and $\tan\theta$.
2. If $\sin\theta = \frac{1}{3}$ and $\theta$ is in Quadrant II, find $\cos\theta$.
3. Simplify $\sec\theta\cos\theta$, $\;\tan\theta\cos\theta$ and $\sec^2\theta - \tan^2\theta$.
4. Find the exact value of $\cos 15°$.
5. Give the amplitude and period of $y = -2\cos\frac{x}{2}$.
6. Solve $\tan x = -1$ for $0° \le x < 360°$.

</div>

<div class="answers">

**Answers.** 1. $r = 13$: $-\frac{12}{13}$, $\frac{5}{13}$, $-\frac{12}{5}$. 2. $\cos^2\theta = 1 - \frac{1}{9} = \frac{8}{9}$; Quadrant II is negative: $-\frac{2\sqrt{2}}{3}$. 3. 1; $\sin\theta$; 1. 4. $\cos(45° - 30°) = \frac{\sqrt{6} + \sqrt{2}}{4}$. 5. Amplitude 2; period $\frac{2\pi}{1/2} = 4\pi$. 6. $135°$ and $315°$.

</div>

## Oblique Triangles

An **oblique** triangle has no right angle, so SOH-CAH-TOA does not apply directly. Use the laws of sines and cosines. Label the angles $A$, $B$, $C$ and the sides opposite them $a$, $b$, $c$.

<div class="fig">
<svg viewBox="0 0 220 150" width="200"><path d="M30 130L190 130L120 20Z" fill="none" stroke="#1b2233" stroke-width="2"/><g font-family="Segoe UI, Arial" font-size="12" fill="#1b2233"><text x="114" y="14">A</text><text x="16" y="142">B</text><text x="194" y="142">C</text><text x="106" y="146" fill="#2f5fd0">a</text><text x="160" y="72" fill="#2f5fd0">b</text><text x="62" y="72" fill="#2f5fd0">c</text></g></svg>
</div>

<div class="box key">

**Law of sines** (use when you know an angle and its opposite side: AAS, ASA, SSA):
$$\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}$$

**Law of cosines** (use for SAS and SSS):
$$a^2 = b^2 + c^2 - 2bc\cos A \qquad b^2 = a^2 + c^2 - 2ac\cos B \qquad c^2 = a^2 + b^2 - 2ab\cos C$$

**Area:** $\frac{1}{2}ab\sin C$ (two sides and the angle between them).

</div>

<div class="box warn">

Some cheat sheets write the law of cosines as "$b^2 = a^2 + c^2 - ac\cos A$" or similar. Two things must be right: the term has a **2** in it, and the angle is the one **opposite the side on the left**. $b^2$ goes with $\cos B$, never $\cos A$. When $C = 90°$, $\cos C = 0$ and the law becomes the Pythagorean theorem, a good way to remember it.

</div>

<div class="box example">

**Example 1.** (a) $A = 30°$, $B = 45°$ and $a = 10$. Find $b$. (b) $b = 5$, $c = 8$ and $A = 60°$. Find $a$. (c) A triangle has sides 3, 5 and 7. Find its largest angle.

**Solution.**
- (a) $\frac{b}{\sin 45°} = \frac{10}{\sin 30°}$, so $b = \frac{10 \cdot \frac{\sqrt{2}}{2}}{\frac{1}{2}} = $ **$10\sqrt{2}$**.
- (b) $a^2 = 25 + 64 - 2(5)(8)\cos 60° = 89 - 40 = 49$, so **$a = 7$**.
- (c) The largest angle is opposite 7: $\cos C = \frac{9 + 25 - 49}{2(3)(5)} = \frac{-15}{30} = -\frac{1}{2}$, so **$C = 120°$**.

</div>

<div class="box example">

**Example 2.** Two roads leave a junction at an angle of $60°$. One car drives 8 km along one road and another drives 5 km along the other. How far apart are they?

**Solution.** $d^2 = 8^2 + 5^2 - 2(8)(5)\cos 60° = 89 - 40 = 49$, so **$d = 7$ km**.

</div>

<div class="box try">

**Try it**

1. In $\triangle ABC$, $A = 45°$, $C = 30°$ and $c = 6$. Find $a$.
2. $a = 7$, $b = 8$, $C = 60°$. Find $c$.
3. A triangle has sides 5, 7 and 8. Find the angle opposite 7.
4. Find the area of a triangle with sides 6 and 10 and an included angle of $30°$.
5. Which law would you use first when you know all three sides?

</div>

<div class="answers">

**Answers.** 1. $a = \frac{6\sin 45°}{\sin 30°} = 6\sqrt{2}$. 2. $c^2 = 49 + 64 - 56 = 57$, $c = \sqrt{57}$. 3. $\cos B = \frac{25 + 64 - 49}{2(5)(8)} = \frac{40}{80} = \frac{1}{2}$, so $60°$. 4. $\frac{1}{2}(6)(10)(\frac{1}{2}) = 15$. 5. The law of cosines.

</div>
