# Geometry

<p class="part-intro">Geometry is about shapes, sizes and positions. Many questions give a figure and ask for an angle, a length, an area or a volume. Learn the definitions exactly and the handful of facts that produce most answers.</p>

## Points, Lines, Planes and Angles

### The building blocks

| Term | Meaning | Notation |
|---|---|---|
| Point | an exact location, with no size | $A$ |
| Line | a straight path with no beginning or end | $\overleftrightarrow{AB}$ |
| Ray | part of a line with one endpoint, extending forever in one direction | $\overrightarrow{AB}$ (starts at $A$) |
| Segment | part of a line with two endpoints; it has a length | $\overline{AB}$, length $AB$ |
| Plane | a flat surface extending forever | plane $P$ |

Points on one line are **collinear**; points on one plane are **coplanar**. Two lines that meet are **intersecting**; two lines in a plane that never meet are **parallel** ($\parallel$); lines meeting at a right angle are **perpendicular** ($\perp$). **Congruent** figures have the same size and shape ($\cong$). The **midpoint** of a segment divides it into two congruent halves, and a **bisector** is anything that passes through that midpoint.

### Angles

An **angle** is formed by two rays with a common endpoint, the **vertex**. The angle below is $\angle ABC$ (or $\angle CBA$, or $\angle B$): the vertex letter is always in the middle. Angles are measured in **degrees**; a full turn is $360°$.

| Type | Measure |
|---|---|
| Acute | more than $0°$, less than $90°$ |
| Right | exactly $90°$ (marked with a small square) |
| Obtuse | more than $90°$, less than $180°$ |
| Straight | exactly $180°$ (a straight line) |
| Reflex | more than $180°$, less than $360°$ |

<div class="fig">
<svg viewBox="0 0 520 110" width="500"><g stroke="#1b2233" stroke-width="2" fill="none"><path d="M20 90H110M20 90L95 40"/><path d="M150 90H240M150 90V20"/><rect x="150" y="80" width="10" height="10" stroke-width="1.2"/><path d="M280 90H370M280 90L225 35"/><path d="M400 90H500M400 90H310"/></g><g fill="none" stroke="#2f5fd0" stroke-width="1.5"><path d="M50 90A30 30 0 0 0 45 73"/><path d="M305 90A25 25 0 0 0 262 73"/><path d="M420 90A20 20 0 0 0 380 90"/></g><g font-family="Segoe UI, Arial" font-size="12" fill="#1b2233" text-anchor="middle"><text x="60" y="106">acute</text><text x="190" y="106">right</text><text x="300" y="106">obtuse</text><text x="400" y="106">straight (180°)</text></g></svg>
</div>

### Angle pairs

<div class="box key">

- **Complementary angles** add up to $90°$. The complement of $x$ is $90° - x$.
- **Supplementary angles** add up to $180°$. The supplement of $x$ is $180° - x$.
- **Adjacent angles** share a vertex and a side and do not overlap.
- A **linear pair** is two adjacent angles whose outer sides form a straight line. They are supplementary.
- **Vertical angles** are the opposite angles formed when two lines cross. They are always **equal**.
- An **angle bisector** splits an angle into two equal angles.

</div>

<div class="fig">
<svg viewBox="0 0 220 120" width="200"><g stroke="#1b2233" stroke-width="2"><line x1="20" y1="20" x2="200" y2="100"/><line x1="20" y1="100" x2="200" y2="20"/></g><g font-family="Cambria, Georgia" font-size="15" fill="#2f5fd0" font-style="italic"><text x="104" y="38">c</text><text x="104" y="92">d</text><text x="62" y="66">a</text><text x="148" y="66">b</text></g></svg>
<div class="cap">Vertical angles: a = b and c = d. Each of a, b is supplementary to each of c, d.</div>
</div>

<div class="box warn">

Vertical angles are not defined as "angles that are equal". They are defined by their **position** (opposite each other at a crossing), and being equal is a fact you can then prove: $a + c = 180°$ and $b + c = 180°$, so $a = b$.

</div>

<div class="box example">

**Example 1.** Find the complement and supplement of $37°$. Then find an angle whose supplement is three times its complement.

**Solution.** Complement $90 - 37 = $ **53°**; supplement $180 - 37 = $ **143°**. For the second: $180 - x = 3(90 - x)$, so $180 - x = 270 - 3x$, $2x = 90$, and **$x = 45°$**.

</div>

<div class="box example">

**Example 2.** Two angles form a linear pair. One is $(3x + 10)°$ and the other is $(5x - 6)°$. Find them.

**Solution.** $3x + 10 + 5x - 6 = 180$, so $8x = 176$ and $x = 22$. The angles are **76° and 104°**.

</div>

<div class="box try">

**Try it**

1. Find the complement of $68°$ and the supplement of $112°$.
2. Two complementary angles are in the ratio $2 : 3$. Find them.
3. Two lines cross. One angle is $(4x - 20)°$ and its vertical angle is $(2x + 30)°$. Find all four angles.
4. An angle is $24°$ less than twice its supplement. Find it.
5. What kind of angle is $179°$? $181°$? $90.5°$?

</div>

<div class="answers">

**Answers.** 1. $22°$; $68°$. 2. $36°$ and $54°$. 3. $4x - 20 = 2x + 30$, $x = 25$: angles $80°$, $80°$, $100°$, $100°$. 4. $x = 2(180 - x) - 24$, so $3x = 336$, $x = 112°$. 5. Obtuse; reflex; obtuse.

</div>

## Parallel Lines and Transversals

A **transversal** is a line that crosses two or more lines. When it crosses two **parallel** lines, it makes eight angles, and they come in equal groups.

<div class="fig">
<svg viewBox="0 0 360 200" width="330"><g stroke="#1b2233" stroke-width="2"><line x1="20" y1="60" x2="340" y2="60"/><line x1="20" y1="140" x2="340" y2="140"/><line x1="250" y1="190" x2="150" y2="10"/></g><g font-family="Segoe UI, Arial" font-size="12" fill="#56617a"><text x="300" y="52">line 1</text><text x="300" y="132">line 2</text><text x="160" y="20">line 3 (transversal)</text></g><g font-family="Cambria, Georgia" font-size="15" fill="#2f5fd0" font-style="italic"><text x="152" y="52">a</text><text x="184" y="52">b</text><text x="166" y="78">c</text><text x="198" y="78">d</text><text x="206" y="132">e</text><text x="234" y="132">f</text><text x="192" y="158">g</text><text x="222" y="158">h</text></g></svg>
<div class="cap">Lines 1 and 2 are parallel; line 3 is the transversal.</div>
</div>

<div class="box key">

| Pair | Where | Relationship | In the figure |
|---|---|---|---|
| Corresponding | same position at each crossing | **equal** | $a = e$, $b = f$, $c = g$, $d = h$ |
| Alternate interior | between the parallels, opposite sides of the transversal | **equal** | $c = f$, $d = e$ |
| Alternate exterior | outside the parallels, opposite sides | **equal** | $a = h$, $b = g$ |
| Same-side interior | between the parallels, same side | **supplementary** (add to $180°$) | $c + e = 180°$, $d + f = 180°$ |
| Same-side exterior | outside the parallels, same side | **supplementary** | $a + g = 180°$, $b + h = 180°$ |
| Vertical | opposite at one crossing | **equal** | $a = d$, $b = c$, $e = h$, $f = g$ |

</div>

<div class="box tip">

**Shortcut:** with two parallel lines and a transversal, there are only two sizes of angle. All the acute ones are equal, all the obtuse ones are equal, and an acute one plus an obtuse one makes $180°$.

</div>

The converses are also true: if corresponding angles (or alternate interior angles) are equal, the lines are parallel.

<div class="box example">

**Example 1.** In the figure, $a = 65°$. Find the other seven angles.

**Solution.** In this figure $a$, $d$, $e$, $h$ are the acute angles: all **65°**. The others, $b$, $c$, $f$, $g$, are $180 - 65 = $ **115°**.

</div>

<div class="box example">

**Example 2.** Two parallel lines are cut by a transversal. Two same-side interior angles measure $(2x + 15)°$ and $(3x - 5)°$. Find $x$.

**Solution.** Same-side interior angles are supplementary: $5x + 10 = 180$, so **$x = 34$** (the angles are $83°$ and $97°$).

</div>

<div class="box try">

**Try it**

1. In the figure, $g = 118°$. Find $c$, $f$ and $e$.
2. Alternate interior angles measure $(5x - 12)°$ and $(3x + 20)°$. Find $x$ and the angle.
3. Corresponding angles measure $72°$ and $(4y)°$. Find $y$.
4. If $d = (x + 40)°$ and $f = (2x + 20)°$, find $x$.

</div>

<div class="answers">

**Answers.** 1. $c = g = 118°$ (corresponding); $f = g = 118°$ (vertical); $e = 62°$. 2. $x = 16$, angle $68°$. 3. $y = 18$. 4. $d$ and $f$ are same-side interior: $3x + 60 = 180$, $x = 40$.

</div>

## Triangles

### Classifying triangles

| By sides | | By angles | |
|---|---|---|---|
| Equilateral | all three sides equal (all angles $60°$) | Acute | all angles less than $90°$ |
| Isosceles | at least two sides equal; the angles opposite them (base angles) are equal | Right | one $90°$ angle |
| Scalene | no equal sides, no equal angles | Obtuse | one angle more than $90°$ |

### The big angle facts

<div class="box key">

- The angles of a triangle add up to **180°**.
- An **exterior angle** equals the **sum of the two remote (non-adjacent) interior angles**. In the figure, $d = a + c$.
- The **longest side** is opposite the **largest angle**, and the shortest side opposite the smallest angle.

</div>

<div class="fig">
<svg viewBox="0 0 300 150" width="280"><g stroke="#1b2233" stroke-width="2" fill="none"><path d="M30 125L130 20L220 125Z"/><line x1="220" y1="125" x2="290" y2="125"/></g><g font-family="Cambria, Georgia" font-size="15" fill="#2f5fd0" font-style="italic"><text x="125" y="44">a</text><text x="52" y="118">c</text><text x="196" y="118">b</text><text x="238" y="116">d</text></g></svg>
<div class="cap">Exterior angle d = a + c, and d + b = 180°.</div>
</div>

### The triangle inequality

<div class="box key">

The sum of any two sides must be **greater** than the third side. If two sides are $a$ and $b$, the third side $c$ satisfies $|a - b| < c < a + b$.

</div>

Example: sides 3, 4, 8 cannot form a triangle because $3 + 4 < 8$. Two sides of 5 and 9 allow a third side strictly between 4 and 14.

### Congruent triangles

Two triangles are **congruent** if all corresponding sides and angles are equal. You only need to check three things:

<div class="box key">

**SSS** (three sides), **SAS** (two sides and the angle between them), **ASA** (two angles and the side between them), **AAS** (two angles and a side not between them), and **HL** for right triangles (hypotenuse and a leg).

**Not enough:** AAA (gives the same shape, not the same size) and SSA (can fit two different triangles).

Once triangles are congruent, all their corresponding parts are equal (**CPCTC**).

</div>

### Special segments and centers

| Segment | Definition | They meet at the | Fact |
|---|---|---|---|
| Median | vertex to the midpoint of the opposite side | **centroid** | it divides each median $2 : 1$ from the vertex; it is the balance point |
| Altitude | from a vertex, perpendicular to the opposite side (the height) | **orthocenter** | |
| Angle bisector | splits a vertex angle in half | **incenter** | center of the inscribed circle |
| Perpendicular bisector | perpendicular to a side at its midpoint | **circumcenter** | center of the circle through all three vertices |

The **midsegment** joining the midpoints of two sides is parallel to the third side and **half** as long.

### Area of a triangle

<div class="box key">

- $A = \dfrac{1}{2}bh$: base times height (the height is perpendicular to the base) over 2.
- **Heron's formula** when you know the three sides: $s = \dfrac{a + b + c}{2}$ and $A = \sqrt{s(s - a)(s - b)(s - c)}$.
- Equilateral triangle of side $s$: $A = \dfrac{\sqrt{3}}{4}s^2$, height $\dfrac{\sqrt{3}}{2}s$.
- Two sides and the included angle: $A = \dfrac{1}{2}ab\sin C$ (Part 4).

</div>

<div class="box example">

**Example 1.** The angles of a triangle are in the ratio $2 : 3 : 4$. Find them. Then find the area of a triangle with sides 13, 14 and 15.

**Solution.** $2x + 3x + 4x = 180$, so $x = 20$: the angles are **40°, 60°, 80°**.

Heron: $s = \frac{13 + 14 + 15}{2} = 21$. $A = \sqrt{21 \cdot 8 \cdot 7 \cdot 6} = \sqrt{7{,}056} = $ **84**.

</div>

<div class="box example">

**Example 2.** In an isosceles triangle, the vertex angle is $40°$. Find each base angle. In another triangle, an exterior angle is $130°$ and one remote interior angle is $55°$; find the other.

**Solution.** Base angles: $\frac{180 - 40}{2} = $ **70°** each. Exterior angle: $130 = 55 + x$, so **$x = 75°$**.

</div>

<div class="box try">

**Try it**

1. Two angles of a triangle are $48°$ and $67°$. Find the third and classify the triangle.
2. Can 6, 7, 13 be the sides of a triangle? What are the possible whole-number lengths for the third side if two sides are 6 and 10?
3. The base angles of an isosceles triangle are each $(2x + 10)°$ and the vertex angle is $(x + 10)°$. Find all three angles.
4. Which side of $\triangle ABC$ is longest if $\angle A = 50°$ and $\angle B = 70°$?
5. Find the area of an equilateral triangle with side 6.
6. The medians of a triangle meet at $G$. A median is 18 cm long. How far is $G$ from the vertex?

</div>

<div class="answers">

**Answers.** 1. $65°$; acute (and scalene). 2. No ($6 + 7 = 13$, not greater); 5 to 15. 3. $2(2x + 10) + (x + 10) = 180$, so $5x + 30 = 180$ and $x = 30$: the angles are $70°$, $70°$, $40°$. 4. $\angle C = 60°$, so the largest angle is $B$ and the longest side is $AC$ (opposite $B$). 5. $\frac{\sqrt{3}}{4}(36) = 9\sqrt{3}$. 6. 12 cm.

</div>

## Right Triangles and the Pythagorean Theorem

In a right triangle, the two sides that form the right angle are the **legs**, and the side opposite the right angle, the longest side, is the **hypotenuse**.

<div class="box key">

**Pythagorean theorem:** $a^2 + b^2 = c^2$, where $a$ and $b$ are the legs and $c$ is the hypotenuse.

**Converse (classifying any triangle with longest side $c$):**
- $c^2 = a^2 + b^2$: right triangle.
- $c^2 < a^2 + b^2$: acute triangle.
- $c^2 > a^2 + b^2$: obtuse triangle.

</div>

<div class="box tip">

**Pythagorean triples to memorize** (and their multiples): 3-4-5 (6-8-10, 9-12-15, 12-16-20, 15-20-25), 5-12-13 (10-24-26), 8-15-17, 7-24-25, 20-21-29, 9-40-41. Spotting one saves the whole computation.

</div>

<div class="box example">

**Example 1.** A 13-m ladder leans against a wall with its foot 5 m from the wall. How high does it reach? Then find the diagonal of an 8 cm by 15 cm rectangle, and the longest rod that fits in a 3 × 4 × 12 box.

**Solution.** $h^2 + 5^2 = 13^2$, so $h^2 = 144$ and $h = $ **12 m** (a 5-12-13 triple). The diagonal is $\sqrt{64 + 225} = $ **17 cm** (8-15-17). For the box, the space diagonal is $\sqrt{3^2 + 4^2 + 12^2} = \sqrt{169} = $ **13**.

</div>

### Special right triangles

<div class="box key">

**45°-45°-90° (isosceles right triangle):** sides $x : x : x\sqrt{2}$. The hypotenuse is a leg times $\sqrt{2}$. The diagonal of a square of side $s$ is $s\sqrt{2}$.

**30°-60°-90°:** sides $x : x\sqrt{3} : 2x$. The short leg (opposite $30°$) is half the hypotenuse; the long leg (opposite $60°$) is the short leg times $\sqrt{3}$.

</div>

<div class="fig">
<svg viewBox="0 0 400 140" width="380"><g stroke="#1b2233" stroke-width="2" fill="none"><path d="M20 120H120V20Z"/><path d="M200 120H373V20Z"/></g><g stroke="#1b2233" stroke-width="1.2" fill="none"><path d="M110 120V110H120"/><path d="M363 120V110H373"/></g><g font-family="Cambria, Georgia" font-size="14" fill="#2f5fd0"><text x="62" y="136">x</text><text x="126" y="74">x</text><text x="40" y="62">x√2</text><text x="40" y="114" font-size="11" fill="#56617a">45°</text><text x="104" y="40" font-size="11" fill="#56617a">45°</text><text x="275" y="136">x√3</text><text x="380" y="74">x</text><text x="262" y="62">2x</text><text x="232" y="114" font-size="11" fill="#56617a">30°</text><text x="352" y="42" font-size="11" fill="#56617a">60°</text></g></svg>
</div>

<div class="box example">

**Example 2.** The hypotenuse of a 30-60-90 triangle is 10. Find the legs. The leg of an isosceles right triangle is 7; find the hypotenuse.

**Solution.** Short leg $= \frac{10}{2} = $ **5**; long leg $= 5\sqrt{3}$. Hypotenuse $= $ **$7\sqrt{2}$**.

</div>

<div class="box try">

**Try it**

1. The legs of a right triangle are 9 and 12. Find the hypotenuse.
2. The hypotenuse is 25 and one leg is 7. Find the other leg.
3. Is a triangle with sides 7, 8, 11 acute, right or obtuse?
4. Find the diagonal of a square with side 5.
5. An equilateral triangle has side 8. Find its height.
6. A boat sails 9 km east, then 12 km north. How far is it from its start?

</div>

<div class="answers">

**Answers.** 1. 15. 2. 24. 3. $121 > 49 + 64 = 113$: obtuse. 4. $5\sqrt{2}$. 5. Half of it is a 30-60-90 triangle with short leg 4: height $4\sqrt{3}$. 6. 15 km.

</div>

## Similar Triangles and Proportions

**Similar** figures have the same shape but not necessarily the same size: corresponding angles are equal and corresponding sides are proportional. We write $\triangle ABC \sim \triangle DEF$, listing matching vertices in order.

<div class="box key">

**Tests for similar triangles:** **AA** (two pairs of equal angles), **SAS~** (two sides in the same ratio with the included angles equal), **SSS~** (all three pairs of sides in the same ratio).

**Scale factor $k$:** if the sides are in the ratio $k$, the perimeters are in the ratio $k$, the **areas in the ratio $k^2$**, and (for solids) the **volumes in the ratio $k^3$**.

</div>

<div class="box example">

**Example 1.** A 1.6-m student casts a 2-m shadow at the same time a tree casts a 15-m shadow. How tall is the tree?

**Solution.** The sun's rays make similar triangles: $\frac{h}{15} = \frac{1.6}{2}$, so $h = $ **12 m**.

</div>

### A line parallel to a side

<div class="fig">
<svg viewBox="0 0 200 170" width="170"><g stroke="#1b2233" stroke-width="2" fill="none"><path d="M40 15L40 150L170 150Z"/><line x1="40" y1="75" x2="98" y2="75"/></g><g font-family="Segoe UI, Arial" font-size="12" fill="#1b2233"><text x="28" y="14">A</text><text x="26" y="80">B</text><text x="102" y="74">D</text><text x="26" y="160">C</text><text x="172" y="162">E</text></g></svg>
<div class="cap">BD ∥ CE, so △ABD ∼ △ACE.</div>
</div>

If a line parallel to one side of a triangle cuts the other two sides, it makes a smaller similar triangle: $\dfrac{AB}{AC} = \dfrac{BD}{CE} = \dfrac{AD}{AE}$. It also divides the two sides in the same ratio: $\dfrac{AB}{BC} = \dfrac{AD}{DE}$.

<div class="box example">

**Example 2.** In the figure, $AB = 4$, $BC = 6$ and $CE = 15$. Find $BD$.

**Solution.** $AC = 4 + 6 = 10$. $\frac{BD}{15} = \frac{4}{10}$, so **$BD = 6$**.

</div>

### Other proportion facts

<div class="box key">

- **Altitude to the hypotenuse:** in a right triangle, the altitude to the hypotenuse splits it into segments $p$ and $q$, and $h^2 = pq$. Each leg satisfies $\text{leg}^2 = (\text{its adjacent segment}) \times (\text{hypotenuse})$.
- **Angle bisector theorem:** the bisector of an angle divides the opposite side in the ratio of the two sides forming the angle.

</div>

<div class="box try">

**Try it**

1. $\triangle ABC \sim \triangle PQR$ with $AB = 6$, $BC = 9$, $PQ = 10$. Find $QR$.
2. Two similar triangles have sides in the ratio $2 : 5$. The smaller has area 12 cm². Find the larger area.
3. A 2-m pole casts a 3-m shadow. A building casts a 36-m shadow. How tall is the building?
4. In the figure above, $AD = 5$, $DE = 10$ and $BD = 4$. Find $CE$.
5. The altitude to the hypotenuse of a right triangle splits it into segments 4 and 9. Find the altitude.

</div>

<div class="answers">

**Answers.** 1. 15. 2. $12 \times \frac{25}{4} = 75$ cm². 3. 24 m. 4. $AE = 15$: $\frac{4}{CE} = \frac{5}{15}$, so $CE = 12$. 5. $h^2 = 36$, $h = 6$.

</div>
