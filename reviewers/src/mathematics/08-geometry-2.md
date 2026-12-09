## Polygons and Quadrilaterals

### Polygons

A **polygon** is a closed flat figure made of straight segments (its **sides**) that meet only at their endpoints (its **vertices**). A **regular** polygon has all sides equal and all angles equal. A **convex** polygon has every interior angle less than $180°$; a **concave** one has at least one "dent".

| Sides | Name | Sides | Name |
|---|---|---|---|
| 3 | triangle | 8 | octagon |
| 4 | quadrilateral | 9 | nonagon |
| 5 | pentagon | 10 | decagon |
| 6 | hexagon | 11 | hendecagon (undecagon) |
| 7 | heptagon | 12 | dodecagon |

<div class="box key">

For a polygon with $n$ sides:
- Sum of interior angles: $(n - 2) \times 180°$. (From one vertex, the diagonals cut it into $n - 2$ triangles.)
- Sum of exterior angles (one at each vertex): always $360°$.
- Regular polygon: each interior angle $= \dfrac{(n - 2) \times 180°}{n}$; each exterior angle $= \dfrac{360°}{n}$; interior + exterior $= 180°$.
- Number of sides from an angle: $n = \dfrac{360°}{\text{exterior angle}} = \dfrac{360°}{180° - \text{interior angle}}$.
- Number of diagonals: $\dfrac{n(n - 3)}{2}$.

</div>

<div class="box example">

**Example 1.** (a) Find the interior angle sum of an octagon and each angle of a regular octagon. (b) Each interior angle of a regular polygon is $150°$. How many sides does it have? (c) How many diagonals does a decagon have? (d) Which polygon has 20 diagonals?

**Solution.** (a) $6 \times 180° = $ **1,080°**; each angle $1{,}080 \div 8 = $ **135°**. (b) Exterior angle $= 30°$, so $n = \frac{360}{30} = $ **12** (a dodecagon). (c) $\frac{10 \times 7}{2} = $ **35**. (d) $\frac{n(n - 3)}{2} = 20$, so $n^2 - 3n - 40 = 0$ and $(n - 8)(n + 5) = 0$: an **octagon**.

</div>

### Quadrilaterals

The angles of every quadrilateral add up to $360°$.

| Shape | Sides | Angles | Diagonals |
|---|---|---|---|
| **Parallelogram** | both pairs of opposite sides parallel and equal | opposite angles equal; consecutive angles add to $180°$ | bisect each other |
| **Rectangle** | a parallelogram | all four $90°$ | bisect each other and are **equal** |
| **Rhombus** | a parallelogram with all four sides equal | opposite angles equal | bisect each other at **right angles**; bisect the vertex angles |
| **Square** | all sides equal, opposite sides parallel | all $90°$ | equal, perpendicular, bisect each other |
| **Trapezoid** | exactly one pair of parallel sides (the bases) | angles along each leg add to $180°$ | |
| **Isosceles trapezoid** | legs equal | base angles equal | equal |
| **Kite** | two pairs of equal adjacent sides | one pair of opposite angles equal | perpendicular |

A square is a special rectangle **and** a special rhombus; rectangles and rhombuses are special parallelograms. The **median** (midsegment) of a trapezoid joins the midpoints of the legs; its length is the average of the bases, $\frac{b_1 + b_2}{2}$.

<div class="box example">

**Example 2.** (a) One angle of a parallelogram is $70°$. Find the others. (b) A rhombus has diagonals 12 and 16. Find its side and area. (c) A trapezoid has bases 10 and 18. Find its median.

**Solution.** (a) **70°, 110°, 70°, 110°**. (b) The diagonals bisect each other at right angles, making right triangles with legs 6 and 8, so each side is **10**. Area $= \frac{12 \times 16}{2} = $ **96**. (c) $\frac{10 + 18}{2} = $ **14**.

</div>

<div class="box try">

**Try it**

1. Find the interior angle sum of a hexagon and each angle of a regular hexagon.
2. Each exterior angle of a regular polygon is $24°$. How many sides does it have?
3. How many diagonals does a hexagon have?
4. The angles of a quadrilateral are $x$, $2x$, $3x$ and $4x$. Find them.
5. The diagonals of a rectangle are $(3y + 2)$ and $(5y - 6)$. Find $y$ and the length of a diagonal.
6. Which quadrilaterals always have perpendicular diagonals?
7. An isosceles trapezoid has a base angle of $65°$. Find the other three angles.

</div>

<div class="answers">

**Answers.** 1. $720°$; $120°$. 2. 15. 3. $\frac{6 \times 3}{2} = 9$. 4. $10x = 360$: $36°$, $72°$, $108°$, $144°$. 5. $y = 4$; 14. 6. Rhombus, square, kite. 7. $65°$, $115°$, $115°$.

</div>

## Circles

### Parts of a circle

<div class="fig">
<svg viewBox="0 0 330 220" width="320"><circle cx="150" cy="110" r="85" fill="none" stroke="#1b2233" stroke-width="2"/><circle cx="150" cy="110" r="3" fill="#1b2233"/><line x1="150" y1="110" x2="210" y2="50" stroke="#2f5fd0" stroke-width="2"/><line x1="65" y1="110" x2="235" y2="110" stroke="#16805a" stroke-width="2"/><line x1="80" y1="62" x2="196" y2="181" stroke="#a15c00" stroke-width="2"/><line x1="20" y1="195" x2="320" y2="195" stroke="#b42335" stroke-width="2"/><circle cx="150" cy="195" r="3" fill="#b42335"/><line x1="40" y1="20" x2="300" y2="74" stroke="#6a3fc6" stroke-width="2"/><g font-family="Segoe UI, Arial" font-size="11"><text x="128" y="124" fill="#1b2233">center</text><text x="186" y="88" fill="#2f5fd0">radius</text><text x="236" y="122" fill="#16805a">diameter</text><text x="66" y="160" fill="#a15c00">chord</text><text x="232" y="190" fill="#b42335">tangent</text><text x="118" y="212" fill="#b42335">point of tangency</text><text x="244" y="58" fill="#6a3fc6">secant</text></g></svg>
</div>

| Part | Meaning |
|---|---|
| Radius $r$ | a segment from the center to the circle |
| Diameter $d$ | a chord through the center; $d = 2r$ |
| Chord | a segment joining two points of the circle |
| Secant | a line that cuts the circle at two points |
| Tangent | a line that touches the circle at exactly one point, the **point of tangency** |
| Arc | part of the circle between two points: **minor** (less than $180°$), **major** (more than $180°$), **semicircle** ($180°$) |
| Central angle | an angle with its vertex at the center |
| Inscribed angle | an angle with its vertex on the circle and sides that are chords |
| Sector | a "pizza slice": the region between two radii and an arc |
| Segment | the region between a chord and its arc |

### Circumference and area

<div class="box key">

$$C = 2\pi r = \pi d \qquad A = \pi r^2$$

Use $\pi \approx 3.1416$ or $\frac{22}{7}$ when the radius is a multiple of 7.

</div>

### Angles and arcs

<div class="box key">

- A **central angle** equals its intercepted arc.
- An **inscribed angle** is **half** its intercepted arc. So an angle inscribed in a semicircle is $90°$, and inscribed angles intercepting the same arc are equal.
- Opposite angles of a quadrilateral inscribed in a circle (**cyclic quadrilateral**) add up to $180°$.
- A **tangent is perpendicular to the radius** at the point of tangency.
- The two tangent segments from an outside point are **equal**.
- Angle between a tangent and a chord $= \frac{1}{2}$ the intercepted arc.
- Two chords crossing **inside**: the angle $= \frac{1}{2}$(sum of the two intercepted arcs).
- Two secants or tangents meeting **outside**: the angle $= \frac{1}{2}$(difference of the intercepted arcs).

</div>

<div class="fig">
<svg viewBox="0 0 330 170" width="320"><g fill="none" stroke="#1b2233" stroke-width="2"><circle cx="80" cy="85" r="60"/><circle cx="250" cy="85" r="60"/><path d="M80 85L140 85M80 85L95.5 27"/><path d="M193.6 64.5L308 69.5M193.6 64.5L224.6 139.4"/></g><g font-family="Segoe UI, Arial" font-size="11" fill="#2f5fd0"><text x="92" y="76">75°</text><text x="112" y="22">arc = 75°</text><text x="210" y="84">65°</text><text x="236" y="162">arc = 130°</text></g><g font-family="Segoe UI, Arial" font-size="10" fill="#56617a"><text x="40" y="160">central angle = arc</text><text x="200" y="20">inscribed angle = ½ arc</text></g></svg>
</div>

<div class="box example">

**Example 1.** An inscribed angle intercepts an arc of $130°$. Find the angle. A quadrilateral inscribed in a circle has one angle of $105°$; find the opposite angle.

**Solution.** $\frac{130}{2} = $ **65°**. The opposite angle is $180 - 105 = $ **75°**.

</div>

### Chords, tangents and secants: lengths

<div class="box key">

- A radius perpendicular to a chord **bisects** the chord. If a chord of length $c$ is at distance $d$ from the center, then $d^2 + \left(\frac{c}{2}\right)^2 = r^2$.
- **Intersecting chords:** the products of the pieces are equal: $(AE)(EB) = (CE)(ED)$.
- **Two secants from a point:** (whole secant)(outside part) is the same for both.
- **Tangent and secant from a point:** $(\text{tangent})^2 = (\text{whole secant})(\text{outside part})$.

</div>

<div class="box example">

**Example 2.** (a) A chord 16 cm long is in a circle of radius 10 cm. How far is it from the center? (b) Two chords cross; one is cut into pieces 4 and 6, the other into 3 and $x$. Find $x$. (c) From a point outside a circle, a secant's outside part is 4 and the whole secant is 9. How long is a tangent from the same point?

**Solution.** (a) $d^2 + 8^2 = 10^2$, so **$d = 6$ cm**. (b) $3x = 24$, so **$x = 8$**. (c) $t^2 = 9 \times 4 = 36$, so **$t = 6$**.

</div>

### Arc length and sector area

<div class="box key">

With the central angle $\theta$ in **degrees**:
$$\text{arc length} = \frac{\theta}{360°} \times 2\pi r \qquad \text{sector area} = \frac{\theta}{360°} \times \pi r^2$$
With $\theta$ in **radians**: arc length $s = r\theta$ and sector area $= \frac{1}{2}r^2\theta$.

**Segment area** = sector area − triangle area.

</div>

<div class="box warn">

Some cheat sheets print the sector formula as "$\frac{1}{2}r\theta$". That is wrong: the sector area is $\frac{1}{2}r^2\theta$ (with $\theta$ in radians). Check with a full circle: $\theta = 2\pi$ gives $\frac{1}{2}r^2(2\pi) = \pi r^2$. ✓

</div>

<div class="box example">

**Example 3.** In a circle of radius 12, find the length of a $60°$ arc and the area of its sector.

**Solution.** $60°$ is $\frac{1}{6}$ of the circle. Arc $= \frac{1}{6}(24\pi) = $ **$4\pi$**. Sector $= \frac{1}{6}(144\pi) = $ **$24\pi$**.

</div>

### The equation of a circle

<div class="box key">

A circle with center $(h, k)$ and radius $r$: $(x - h)^2 + (y - k)^2 = r^2$. The **general form** $x^2 + y^2 + Dx + Ey + F = 0$ is changed back by completing the square in $x$ and in $y$.

</div>

<div class="box example">

**Example 4.** Write the circle with center $(-2, 5)$ and radius 3. Then find the center and radius of $x^2 + y^2 - 6x + 4y - 12 = 0$.

**Solution.** $(x + 2)^2 + (y - 5)^2 = 9$. For the second: $(x^2 - 6x + 9) + (y^2 + 4y + 4) = 12 + 9 + 4$, so $(x - 3)^2 + (y + 2)^2 = 25$: **center $(3, -2)$, radius 5**.

</div>

<div class="box try">

**Try it**

1. A circle has diameter 10. Find its circumference and area in terms of $\pi$.
2. A circle has area $81\pi$. Find its circumference.
3. A central angle is $80°$. What is an inscribed angle that intercepts the same arc?
4. Two tangent segments from a point to a circle have lengths 8 and $(2x + 2)$. Find $x$.
5. Find the area and arc length of a $90°$ sector of a circle with radius 4.
6. Find the center and radius of $x^2 + y^2 + 8x - 2y + 8 = 0$.
7. Using $\pi = \frac{22}{7}$, find the circumference and area of a circle with radius 7.

</div>

<div class="answers">

**Answers.** 1. $10\pi$; $25\pi$. 2. $r = 9$, so $18\pi$. 3. $40°$. 4. $2x + 2 = 8$, $x = 3$. 5. Area $\frac{1}{4}(16\pi) = 4\pi$; arc $\frac{1}{4}(8\pi) = 2\pi$. 6. $(x + 4)^2 + (y - 1)^2 = 9$: center $(-4, 1)$, radius 3. 7. 44; 154.

</div>

## Perimeter and Area

**Perimeter** is the distance around a flat figure (in units such as cm). **Area** is the space inside it (in square units such as cm²).

<div class="box key">

| Figure | Perimeter | Area |
|---|---|---|
| Square, side $s$ | $4s$ | $s^2$ |
| Rectangle, length $l$, width $w$ | $2l + 2w$ | $lw$ |
| Parallelogram, sides $a$, $b$, base $b$, height $h$ | $2a + 2b$ | $bh$ |
| Triangle, sides $a$, $b$, $c$, base $b$, height $h$ | $a + b + c$ | $\frac{1}{2}bh$ |
| Trapezoid, bases $b_1$, $b_2$, height $h$ | sum of the four sides | $\frac{1}{2}(b_1 + b_2)h$ |
| Rhombus or kite, diagonals $d_1$, $d_2$ | (rhombus) $4s$ | $\frac{1}{2}d_1d_2$ |
| Circle, radius $r$ | $C = 2\pi r$ | $\pi r^2$ |
| Regular polygon, apothem $a$, perimeter $P$ | $P$ | $\frac{1}{2}aP$ |
| Regular hexagon, side $s$ | $6s$ | $\frac{3\sqrt{3}}{2}s^2$ |

The **height** is always perpendicular to the base. The **apothem** of a regular polygon is the perpendicular distance from its center to a side.

</div>

<div class="box key">

**Area of a triangle from its vertices** $(x_1, y_1)$, $(x_2, y_2)$, $(x_3, y_3)$:
$$A = \frac{1}{2}\left|x_1(y_2 - y_3) + x_2(y_3 - y_1) + x_3(y_1 - y_2)\right|$$

</div>

### Composite and shaded figures

Split the figure into simple pieces and add, or take a big shape and subtract the holes.

<div class="box example">

**Example 1.** A circle is inscribed in a square of side 10 cm. Find the area of the four corner regions outside the circle.

**Solution.** The circle's diameter is 10, so its radius is 5. Shaded area $= 10^2 - \pi(5^2) = $ **$100 - 25\pi \approx 21.46$ cm²**.

</div>

<div class="box example">

**Example 2.** A running track is a 100 m by 60 m rectangle with a semicircle on each 60-m end. Find the length of the track around the outside and the area it encloses.

**Solution.** The two semicircles make one circle of diameter 60. Perimeter $= 2(100) + 60\pi \approx 200 + 188.5 = $ **388.5 m**. Area $= 100 \times 60 + \pi(30^2) = 6{,}000 + 900\pi \approx $ **8,827 m²**.

</div>

<div class="box tip">

**Scaling.** If every length is multiplied by $k$, perimeter is multiplied by $k$ and area by $k^2$. Doubling the side of a square makes its area 4 times as big; increasing a radius by 10% increases the area by 21% ($1.1^2 = 1.21$).

</div>

<div class="box try">

**Try it**

1. Find the area of a trapezoid with bases 8 and 14 and height 5.
2. A rhombus has diagonals 10 and 24. Find its area, side and perimeter.
3. A rectangle's perimeter is 30 cm and its length is twice its width. Find its area.
4. A circle is inscribed in a square of area 64. Find the area of the circle.
5. A 6 m by 4.5 m floor is tiled at ₱450 per square meter. What does it cost?
6. Find the area of the triangle with vertices $(0, 0)$, $(6, 0)$ and $(2, 5)$.
7. Find the area of a regular hexagon with side 4.

</div>

<div class="answers">

**Answers.** 1. 55. 2. 120; 13; 52. 3. $w = 5$, $l = 10$: 50 cm². 4. Side 8, so $r = 4$: $16\pi$. 5. 27 m², ₱12,150. 6. 15. 7. $\frac{3\sqrt{3}}{2}(16) = 24\sqrt{3}$.

</div>

## Solid Figures: Surface Area and Volume

A solid's **faces** are its flat surfaces, its **edges** are where faces meet, and its **vertices** are its corners. **Surface area** is the total area of all its surfaces; **volume** is the space inside, in cubic units. For any polyhedron (a solid with flat faces), **Euler's formula** holds: $V - E + F = 2$. A cube has $8 - 12 + 6 = 2$.

<div class="box key">

| Solid | Volume | Surface area |
|---|---|---|
| Cube, edge $s$ | $s^3$ | $6s^2$ |
| Rectangular prism (box) | $lwh$ | $2(lw + lh + wh)$ |
| Any prism, base area $B$, base perimeter $P$ | $Bh$ | $2B + Ph$ |
| Cylinder, radius $r$ | $\pi r^2h$ | lateral $2\pi rh$; total $2\pi r^2 + 2\pi rh$ |
| Pyramid, base area $B$ | $\frac{1}{3}Bh$ | $B + \frac{1}{2}P\ell$ (regular pyramid, slant height $\ell$) |
| Cone, radius $r$, slant height $\ell = \sqrt{r^2 + h^2}$ | $\frac{1}{3}\pi r^2h$ | lateral $\pi r\ell$; total $\pi r^2 + \pi r\ell$ |
| Sphere | $\frac{4}{3}\pi r^3$ | $4\pi r^2$ |
| Hemisphere | $\frac{2}{3}\pi r^3$ | curved $2\pi r^2$; total (with the flat base) $3\pi r^2$ |

A pyramid holds $\frac{1}{3}$ of the prism with the same base and height; a cone holds $\frac{1}{3}$ of the matching cylinder.

</div>

<div class="box warn">

Some cheat sheets list the cylinder's surface area as $2\pi rh$ and the cone's as $\pi r\sqrt{r^2 + h^2}$. Those are only the **lateral** (side) areas. The **total** surface area adds the circular base(s): $2\pi r^2 + 2\pi rh$ for a cylinder and $\pi r^2 + \pi r\sqrt{r^2 + h^2}$ for a cone. Read whether a question wants lateral or total area.

</div>

<div class="box example">

**Example 1.** Find the volume and total surface area of: (a) a 5 × 4 × 3 box; (b) a cylinder with $r = 3$, $h = 10$; (c) a cone with $r = 6$, $h = 8$; (d) a sphere with $r = 3$.

**Solution.**
- (a) $V = 60$; $SA = 2(20 + 15 + 12) = $ **94**.
- (b) $V = \pi(9)(10) = $ **$90\pi$**; $SA = 2\pi(9) + 2\pi(3)(10) = 18\pi + 60\pi = $ **$78\pi$**.
- (c) $\ell = \sqrt{36 + 64} = 10$. $V = \frac{1}{3}\pi(36)(8) = $ **$96\pi$**; $SA = 36\pi + 60\pi = $ **$96\pi$**.
- (d) $V = \frac{4}{3}\pi(27) = $ **$36\pi$**; $SA = 4\pi(9) = $ **$36\pi$**.

</div>

<div class="box example">

**Example 2.** A cone of radius 3 cm and height 4 cm is full of water. The water is poured into an empty cylinder of radius 3 cm. How deep is the water?

**Solution.** Cone volume $= \frac{1}{3}\pi(9)(4) = 12\pi$. In the cylinder, $\pi(9)h = 12\pi$, so **$h = \frac{4}{3}$ cm**. (One third of the cone's height, as expected.)

</div>

<div class="box tip">

**Scaling solids.** Multiply every length by $k$ and the surface area grows by $k^2$, the volume by $k^3$. Doubling every dimension of a box makes it hold 8 times as much.

</div>

<div class="box try">

**Try it**

1. A cube has surface area 150 cm². Find its volume.
2. Using $\pi = \frac{22}{7}$, find the volume and lateral area of a cylinder with radius 7 and height 10.
3. A square pyramid has base edge 6 and height 4. Find its volume, slant height and total surface area.
4. A sphere has surface area $100\pi$. Find its volume.
5. Two similar cones have heights 3 and 6. What is the ratio of their volumes?
6. How many 2-cm cubes fit exactly in a 10 cm × 6 cm × 4 cm box?
7. A polyhedron has 12 vertices and 30 edges. How many faces does it have?

</div>

<div class="answers">

**Answers.** 1. $6s^2 = 150$, $s = 5$: 125 cm³. 2. $V = \frac{22}{7}(49)(10) = 1{,}540$; lateral $= 2 \cdot \frac{22}{7} \cdot 7 \cdot 10 = 440$. 3. $V = \frac{1}{3}(36)(4) = 48$; slant height $\sqrt{4^2 + 3^2} = 5$; $SA = 36 + \frac{1}{2}(24)(5) = 96$. 4. $r = 5$: $\frac{500}{3}\pi$. 5. $1 : 8$. 6. $5 \times 3 \times 2 = 30$. 7. $12 - 30 + F = 2$, so $F = 20$.

</div>

## Postulates, Theorems and Non-Euclidean Geometry

### How geometry is built

Geometry starts from a few **undefined terms** (point, line, plane), then **definitions**, then **postulates** (also called axioms): statements accepted without proof. Everything else is a **theorem**, a statement proved from what came before. A **corollary** follows directly from a theorem.

<div class="box key">

**Euclid's five postulates** (in modern words)
1. A straight line can be drawn through any two points.
2. A segment can be extended into a line without end.
3. A circle can be drawn with any center and any radius.
4. All right angles are equal.
5. **Parallel postulate:** through a point not on a line, there is exactly one line parallel to the given line.

Other postulates you use constantly: through two points there is exactly one line; two lines meet in at most one point; segment addition ($AB + BC = AC$ when $B$ is between $A$ and $C$) and angle addition.

</div>

<div class="box example">

**Example.** Prove that vertical angles are equal.

**Proof.** Two lines cross, forming angles 1 and 3 opposite each other, with angle 2 between them.
- Angles 1 and 2 form a linear pair, so $\angle 1 + \angle 2 = 180°$.
- Angles 2 and 3 form a linear pair, so $\angle 2 + \angle 3 = 180°$.
- Therefore $\angle 1 + \angle 2 = \angle 2 + \angle 3$, and subtracting $\angle 2$ gives $\angle 1 = \angle 3$. ∎

</div>

### Non-Euclidean geometry

For two thousand years, mathematicians tried to prove the parallel postulate from the other four and failed. In the 1800s they showed you can **replace** it and still get a consistent geometry, just not a flat one.

| | Euclidean (flat) | Spherical / elliptic | Hyperbolic |
|---|---|---|---|
| Surface | a flat plane | a sphere | a saddle-shaped surface |
| "Lines" | straight lines | great circles (like the equator) | curves of shortest distance on the saddle |
| Parallels through a point | exactly one | none | infinitely many |
| Angle sum of a triangle | exactly $180°$ | more than $180°$ | less than $180°$ |

<div class="box tip">

**A spherical triangle with three right angles:** start at the North Pole, walk down to the equator, turn $90°$, walk a quarter of the way around the equator, turn $90°$, and walk back to the pole. Each corner is $90°$, so the angles add up to $270°$. Airline routes follow great circles for the same reason: they are the shortest paths on a sphere.

</div>

<div class="box try">

**Try it**

1. What is the difference between a postulate and a theorem?
2. Which postulate does spherical geometry replace, and with what?
3. A triangle drawn on a globe has angles $80°$, $70°$ and $50°$. Is that possible?
4. Give a reason for each step: if $\angle A$ and $\angle B$ are both supplementary to $\angle C$, then $\angle A = \angle B$.

</div>

<div class="answers">

**Answers.** 1. A postulate is accepted without proof; a theorem is proved. 2. The parallel postulate; on a sphere there are no parallel lines. 3. Yes: the sum is $200°$, more than $180°$, as spherical triangles must be. 4. $\angle A + \angle C = 180°$ and $\angle B + \angle C = 180°$ (definition of supplementary), so $\angle A + \angle C = \angle B + \angle C$ (both equal $180°$), and subtracting $\angle C$ gives $\angle A = \angle B$.

</div>
