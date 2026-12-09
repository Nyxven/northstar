# Physics

<p class="part-intro">Physics explains motion, forces, energy, heat, waves, light and electricity. Most physics items need one formula and careful units. In examples, $g$ (the acceleration due to gravity) is $9.8 \text{ m/s}^2$; when a test says "use $g = 10 \text{ m/s}^2$", the arithmetic gets easier.</p>

## Motion in a Straight Line

### Scalars and vectors

<div class="box key">

- A **scalar** has size (magnitude) only: distance, speed, mass, time, temperature, energy.
- A **vector** has magnitude **and direction**: displacement, velocity, acceleration, force, momentum.

</div>

### Distance, displacement, speed and velocity

- **Distance** is the total length of the path traveled. **Displacement** is the straight-line change in position from start to finish, with a direction.
- **Average speed** $= \dfrac{\text{distance}}{\text{time}}$. **Average velocity** $= \dfrac{\text{displacement}}{\text{time}}$.

<div class="box example">

**Example 1.** A student walks 3 km east, then 4 km north, in 1.5 hours. Find the distance, displacement, average speed and average velocity.

**Solution.** Distance $= 3 + 4 = $ **7 km**. Displacement $= \sqrt{3^2 + 4^2} = $ **5 km**, toward the northeast (about 53° north of east). Average speed $= \frac{7}{1.5} \approx $ **4.7 km/h**. Average velocity $= \frac{5}{1.5} \approx $ **3.3 km/h** northeast.

</div>

### Acceleration

**Acceleration** is the rate of change of velocity: $a = \dfrac{v - v_0}{t}$, in m/s². An object accelerates when it speeds up, slows down (negative acceleration, or deceleration) **or changes direction**.

<div class="box key">

**Equations for constant acceleration** ($v_0$ = initial velocity, $v$ = final velocity, $a$ = acceleration, $t$ = time, $d$ = displacement):
$$v = v_0 + at \qquad d = v_0t + \tfrac{1}{2}at^2 \qquad v^2 = v_0^2 + 2ad \qquad d = \tfrac{v_0 + v}{2}\,t$$
Choose the equation that contains the three quantities you know and the one you want.

</div>

<div class="box example">

**Example 2.** (a) A car starts from rest and accelerates at 2 m/s² for 5 s. Find its final speed and the distance covered. (b) A car moving at 20 m/s brakes to a stop in 4 s. Find its acceleration and stopping distance.

**Solution.** (a) $v = 0 + 2(5) = $ **10 m/s**; $d = \frac{1}{2}(2)(5^2) = $ **25 m**. (b) $a = \frac{0 - 20}{4} = $ **−5 m/s²**; $d = \frac{20 + 0}{2}(4) = $ **40 m**.

</div>

### Free fall

Near Earth's surface, without air resistance, **all objects fall with the same acceleration**, $g = 9.8 \text{ m/s}^2$ downward, regardless of mass. A feather and a hammer dropped together on the Moon (no air) land at the same time. In air, light, spread-out objects are slowed by air resistance and may reach a constant **terminal velocity**.

<div class="box example">

**Example 3.** (Use $g = 10 \text{ m/s}^2$.) (a) A stone is dropped from rest. How fast is it going after 3 s, and how far has it fallen? (b) A ball is thrown straight up at 20 m/s. How long does it take to reach the top, and how high does it go?

**Solution.** (a) $v = gt = $ **30 m/s**; $d = \frac{1}{2}gt^2 = \frac{1}{2}(10)(9) = $ **45 m**. (b) At the top its velocity is 0: $t = \frac{20}{10} = $ **2 s**; height $= \frac{v_0^2}{2g} = \frac{400}{20} = $ **20 m**. It takes another 2 s to fall back and returns at 20 m/s.

</div>

<div class="box warn">

At the very top of its path, a ball thrown upward has **zero velocity but is still accelerating** at $g$ downward. Zero velocity does not mean zero acceleration.

</div>

### Motion graphs

| Graph | The slope gives | The area under it gives |
|---|---|---|
| Position (distance) vs time | velocity | |
| Velocity vs time | acceleration | displacement |

On a position–time graph, a straight sloped line means constant velocity, a horizontal line means the object is at rest, and a curve means it is accelerating. On a velocity–time graph, a horizontal line means constant velocity (zero acceleration).

<div class="box try">

**Try it** (use $g = 10 \text{ m/s}^2$)

1. A runner completes one lap of a 400-m track in 80 s. Find her distance, displacement, average speed and average velocity.
2. A bus speeds up from 10 m/s to 25 m/s in 5 s. Find its acceleration.
3. Convert 90 km/h to m/s. How far does a car at that speed travel in 10 s?
4. How far does an object fall from rest in 2 s?
5. A stone is thrown straight up at 30 m/s. How high does it go, and how long until it returns to your hand?
6. On a velocity–time graph, a car's line goes from 0 to 20 m/s over 10 s. What is its acceleration, and how far did it travel?

</div>

<div class="answers">

**Answers.** 1. 400 m; 0 m (she ends where she started); 5 m/s; 0 m/s. 2. 3 m/s². 3. 25 m/s; 250 m. 4. 20 m. 5. $\frac{900}{20} = 45$ m; $3 + 3 = 6$ s. 6. 2 m/s²; the area is $\frac{1}{2}(10)(20) = 100$ m.

</div>

## Vectors and Projectile Motion

### Adding vectors

- Vectors in the **same direction add**; in **opposite directions, subtract** (the result points the way of the larger).
- **Perpendicular** vectors combine by the Pythagorean theorem: 6 N east and 8 N north give a resultant of $\sqrt{36 + 64} = 10$ N toward the northeast.
- Two vectors of sizes $A$ and $B$ give a resultant between $|A - B|$ and $A + B$, depending on the angle between them.

A vector $v$ at angle $\theta$ above the horizontal has **components** $v_x = v\cos\theta$ and $v_y = v\sin\theta$.

<div class="box example">

**Example 1.** A boat heads straight across a river at 4 m/s while the current flows at 3 m/s. What is the boat's actual velocity?

**Solution.** The two velocities are perpendicular: $\sqrt{4^2 + 3^2} = $ **5 m/s**, angled downstream.

</div>

### Projectile motion

A **projectile** is anything thrown or launched that then moves under gravity alone. Its motion splits into two independent parts:

<div class="box key">

- **Horizontal:** constant velocity (no horizontal force, ignoring air resistance). $x = v_xt$.
- **Vertical:** free fall, with acceleration $g$ downward. $y = v_yt - \frac{1}{2}gt^2$.

The time in the air depends **only on the vertical motion**. A bullet fired horizontally and a bullet dropped from the same height hit the ground at the same time.

For a launch from level ground at speed $v_0$ and angle $\theta$: time of flight $= \dfrac{2v_0\sin\theta}{g}$, maximum height $= \dfrac{(v_0\sin\theta)^2}{2g}$, range $= \dfrac{v_0^2\sin 2\theta}{g}$. The range is greatest at **45°**, and complementary angles (such as 30° and 60°) give the same range.

</div>

<div class="box example">

**Example 2.** (Use $g = 10 \text{ m/s}^2$.) (a) A ball rolls off a 20-m cliff at 5 m/s. How long is it in the air, and how far from the base does it land? (b) A ball is kicked at 20 m/s at 30° above level ground. Find its time of flight, maximum height and range.

**Solution.** (a) Vertically it falls 20 m from rest: $20 = \frac{1}{2}(10)t^2$, so $t = $ **2 s**. Horizontally: $5 \times 2 = $ **10 m**.

(b) $v_x = 20\cos 30° \approx 17.3$ m/s; $v_y = 20\sin 30° = 10$ m/s. Time $= \frac{2(10)}{10} = $ **2 s**. Height $= \frac{10^2}{20} = $ **5 m**. Range $= 17.3 \times 2 \approx $ **34.6 m**.

</div>

<div class="box try">

**Try it** (use $g = 10 \text{ m/s}^2$)

1. Find the resultant of 5 N west and 12 N south.
2. Forces of 10 N and 4 N act on an object. What are the largest and smallest possible resultants?
3. A ball is thrown horizontally at 15 m/s from a height of 45 m. How long is it in the air, and how far does it travel horizontally?
4. At the highest point of a projectile's path, what are its vertical velocity, horizontal velocity and acceleration?
5. A ball kicked at 60° lands 30 m away. At what other angle would the same kick (same speed) land 30 m away?

</div>

<div class="answers">

**Answers.** 1. 13 N (southwest). 2. 14 N; 6 N. 3. $45 = 5t^2$, so 3 s; $15 \times 3 = 45$ m. 4. Zero; the same as at launch; $g$ downward. 5. 30°.

</div>

## Forces and Newton's Laws

A **force** is a push or a pull, measured in **newtons** (N). The **net force** is the vector sum of all forces on an object; if it is zero, the forces are **balanced**.

<div class="box key">

**Newton's laws of motion**
1. **Law of inertia:** an object at rest stays at rest, and an object in motion keeps moving in a straight line at constant speed, unless a **net force** acts on it. **Inertia**, the tendency to resist changes in motion, depends on **mass**.
2. **Law of acceleration:** the net force equals mass times acceleration, $F_{\text{net}} = ma$. The acceleration is in the direction of the net force; more force means more acceleration; more mass means less.
3. **Law of action and reaction:** for every action force there is an **equal and opposite** reaction force. The two forces act on **different objects**, so they do not cancel.

</div>

Examples: passengers lurch forward when a jeepney brakes suddenly (inertia; why seatbelts matter); a loaded cart is harder to accelerate than an empty one (second law); a rocket pushes gas down and the gas pushes the rocket up, and when you walk you push the ground back and it pushes you forward (third law).

### Common forces

<div class="box key">

- **Weight** (the force of gravity): $W = mg$. A 50-kg student weighs $50 \times 9.8 = 490$ N on Earth. On the Moon ($g \approx 1.6 \text{ m/s}^2$, about $\frac{1}{6}$ of Earth's), the same student weighs about 80 N, but the mass is still 50 kg.
- **Normal force:** the push of a surface, perpendicular to it. On a level floor with no other vertical forces, it equals the weight.
- **Friction:** opposes sliding. $f = \mu N$, where $\mu$ (mu) is the coefficient of friction. **Static** friction (holding something still) is usually larger than **kinetic** friction (once it slides).
- **Tension:** the pull in a rope, string or cable.
- **Air resistance (drag):** friction from air; it grows with speed.

</div>

<div class="box example">

**Example.** (Use $g = 10 \text{ m/s}^2$.) (a) A 10-kg box is pushed across the floor with 50 N; the coefficient of kinetic friction is 0.2. Find its acceleration. (b) A 60-kg person stands on a scale in an elevator accelerating **upward** at 2 m/s². What does the scale read?

**Solution.** (a) Normal force $= 10 \times 10 = 100$ N, so friction $= 0.2 \times 100 = 20$ N. Net force $= 50 - 20 = 30$ N, so $a = \frac{30}{10} = $ **3 m/s²**. (b) The floor must push up harder than the weight: $N - mg = ma$, so $N = 60(10 + 2) = $ **720 N**. The person feels heavier. (Accelerating downward, the scale reads less; in free fall it reads zero.)

</div>

<div class="box tip">

**Free-body diagrams.** Draw the object as a dot and add an arrow for each force on it (weight down, normal force perpendicular to the surface, friction against the motion, applied forces, tension along ropes). Add them up to get the net force, then use $F = ma$.

</div>

<div class="box try">

**Try it** (use $g = 10 \text{ m/s}^2$)

1. What net force gives a 1,500-kg car an acceleration of 2 m/s²?
2. What is the weight of a 4-kg object on Earth?
3. In a tug of war, one team pulls with 300 N and the other with 250 N. What is the net force?
4. A 5-kg box is pulled with 20 N while friction is 5 N. Find its acceleration.
5. You push on a wall with 100 N. How hard does the wall push on you? Why don't the forces cancel?
6. Why is it harder to stop a loaded truck than a bicycle moving at the same speed?

</div>

<div class="answers">

**Answers.** 1. 3,000 N. 2. 40 N. 3. 50 N toward the stronger team. 4. $\frac{15}{5} = 3$ m/s². 5. 100 N, back toward you; they act on different objects (one on the wall, one on you). 6. The truck has much more mass, so more inertia (and more momentum).

</div>

## Circular Motion and Gravity

### Uniform circular motion

An object moving in a circle at constant speed is still **accelerating**, because its direction keeps changing. The acceleration points **toward the center**: **centripetal** ("center-seeking") acceleration.

<div class="box key">

$$a_c = \frac{v^2}{r} \qquad F_c = \frac{mv^2}{r} \qquad v = \frac{2\pi r}{T}$$
$T$ is the **period** (time for one revolution); the **frequency** $f = \frac{1}{T}$ is revolutions per second.

The centripetal force is not a new kind of force: it is supplied by tension (a stone on a string), friction (a car on a curve) or gravity (the Moon around Earth).

</div>

<div class="box example">

**Example.** A 1,000-kg car rounds a curve of radius 50 m at 20 m/s. Find its centripetal acceleration and the force needed. What happens if the road is icy?

**Solution.** $a_c = \frac{20^2}{50} = $ **8 m/s²**; $F_c = 1{,}000 \times 8 = $ **8,000 N**, supplied by friction between the tires and road. On ice, friction is too small, so the car slides off in a straight line (tangent to the curve), by inertia.

</div>

<div class="box warn">

There is no outward "centrifugal force" pushing you in a turning car. You feel pushed outward because your body tends to keep going straight (inertia) while the car turns.

</div>

### Universal gravitation

<div class="box key">

**Newton's law of universal gravitation:** every two masses attract each other with a force
$$F = \frac{Gm_1m_2}{r^2} \qquad G = 6.67 \times 10^{-11} \text{ N·m}^2/\text{kg}^2$$
The force is proportional to each mass and **inversely proportional to the square of the distance** between their centers. Double the distance, and the force becomes $\frac{1}{4}$; triple it, $\frac{1}{9}$.

</div>

Gravity keeps the Moon orbiting Earth and the planets orbiting the Sun. A satellite in orbit is constantly **falling** toward Earth while moving sideways fast enough to keep missing it. Astronauts on the International Space Station feel weightless because they and the station are falling together, not because gravity is absent (it is still about 90% as strong there).

### Kepler's laws of planetary motion

1. Planets move in **ellipses**, with the Sun at one focus.
2. A line from the Sun to a planet sweeps out **equal areas in equal times**, so a planet moves **faster when closer** to the Sun.
3. The square of a planet's orbital period is proportional to the cube of its average distance from the Sun: $T^2 \propto a^3$. With $T$ in years and $a$ in AU (for the Sun), $T^2 = a^3$.

<div class="box try">

**Try it**

1. What provides the centripetal force for the Moon orbiting Earth? For a car on a curve?
2. If a car's speed on a curve doubles, what happens to the centripetal force needed?
3. Two masses 2 m apart attract with 16 N. What is the force when they are 4 m apart?
4. A planet is 4 AU from the Sun. How long is its year?
5. Why do astronauts in orbit float, even though gravity still acts on them?
6. When is Earth moving fastest in its orbit: when it is closest to the Sun or farthest?

</div>

<div class="answers">

**Answers.** 1. Gravity; friction. 2. It becomes 4 times as large ($v^2$). 3. 4 N (twice the distance, $\frac{1}{4}$ the force). 4. $T^2 = 64$, so 8 years. 5. They are in free fall together with their spacecraft. 6. When it is closest (Kepler's second law).

</div>
