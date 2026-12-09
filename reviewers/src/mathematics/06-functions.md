## Quadratic Equations

A **quadratic equation** can be written in **standard form** $ax^2 + bx + c = 0$ with $a \ne 0$. It has at most two solutions, called **roots**.

### Four ways to solve

**1. Square root property** (when there is no $x$ term, or a perfect square): if $x^2 = k$, then $x = \pm\sqrt{k}$.
- $x^2 = 49$ gives $x = \pm 7$.
- $(x - 3)^2 = 16$ gives $x - 3 = \pm 4$, so $x = 7$ or $x = -1$.

**2. Factoring** with the **zero product property**: if $AB = 0$, then $A = 0$ or $B = 0$. Get 0 on one side first.

<div class="box example">

**Example 1.** Solve $x^2 - 5x - 14 = 0$ and $2x^2 + 7x = 4$.

**Solution.** $(x - 7)(x + 2) = 0$, so **$x = 7$ or $x = -2$**.

Second: $2x^2 + 7x - 4 = 0$; $ac = -8$ with numbers 8 and −1: $(2x - 1)(x + 4) = 0$, so **$x = \frac{1}{2}$ or $x = -4$**.

</div>

<div class="box warn">

**Never divide both sides by the variable.** From $x^2 = 5x$, dividing by $x$ gives only $x = 5$ and loses $x = 0$. Instead: $x^2 - 5x = 0$, $x(x - 5) = 0$, so $x = 0$ or $x = 5$.

</div>

**3. Completing the square.** Make the left side a perfect square by adding $\left(\frac{b}{2}\right)^2$ to both sides (with $a = 1$).

<div class="box example">

**Example 2.** Solve $x^2 + 6x - 7 = 0$ by completing the square.

**Solution.** $x^2 + 6x = 7$. Half of 6 is 3, and $3^2 = 9$: $x^2 + 6x + 9 = 16$, so $(x + 3)^2 = 16$. Then $x + 3 = \pm 4$: **$x = 1$ or $x = -7$**.

</div>

**4. The quadratic formula** works for every quadratic equation.

<div class="box key">

$$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$$

The **discriminant** $D = b^2 - 4ac$ tells you the kind of roots:

| $D$ | Roots |
|---|---|
| $D > 0$ and a perfect square | two different rational roots |
| $D > 0$, not a perfect square | two different irrational roots |
| $D = 0$ | one repeated real root |
| $D < 0$ | two complex (imaginary) roots, conjugates of each other |

</div>

<div class="box example">

**Example 3.** Solve $2x^2 - 4x - 3 = 0$ and $x^2 + 2x + 5 = 0$.

**Solution.** First: $a = 2$, $b = -4$, $c = -3$. $D = 16 + 24 = 40$.
$$x = \frac{4 \pm \sqrt{40}}{4} = \frac{4 \pm 2\sqrt{10}}{4} = \frac{2 \pm \sqrt{10}}{2}$$

Second: $D = 4 - 20 = -16$, so $x = \dfrac{-2 \pm 4i}{2} = $ **$-1 \pm 2i$**.

</div>

### Sum and product of the roots

<div class="box key">

If $r_1$ and $r_2$ are the roots of $ax^2 + bx + c = 0$:
$$r_1 + r_2 = -\frac{b}{a} \qquad r_1 r_2 = \frac{c}{a}$$
An equation with roots $r_1$ and $r_2$ is $x^2 - (\text{sum})x + (\text{product}) = 0$.

</div>

<div class="box example">

**Example 4.** (a) Find the sum and product of the roots of $3x^2 - 12x + 5 = 0$. (b) Write an equation with roots 3 and −5. (c) For what values of $k$ does $x^2 + kx + 9 = 0$ have equal roots?

**Solution.** (a) Sum $= \frac{12}{3} = 4$; product $= \frac{5}{3}$. (b) Sum $-2$, product $-15$: $x^2 + 2x - 15 = 0$. (c) Equal roots need $D = 0$: $k^2 - 36 = 0$, so **$k = \pm 6$**.

</div>

### Equations that turn into quadratics

<div class="box example">

**Example 5.** Solve $\sqrt{2x + 3} = x$, $\;\dfrac{x^2}{x - 1} = \dfrac{1}{x - 1}$ and $x^4 - 13x^2 + 36 = 0$.

**Solution.**
- **Radical:** square both sides: $2x + 3 = x^2$, so $x^2 - 2x - 3 = 0$ and $x = 3$ or $x = -1$. Check: $x = 3$ gives $\sqrt{9} = 3$ ✓; $x = -1$ gives $\sqrt{1} = 1 \ne -1$ ✗. Only **$x = 3$**. (Squaring can create false, **extraneous** roots, so always check.)
- **Rational:** multiply by $x - 1$: $x^2 = 1$, so $x = \pm 1$. But $x = 1$ makes the denominator 0, so only **$x = -1$**.
- **Quadratic in form:** let $u = x^2$: $u^2 - 13u + 36 = 0$, so $u = 4$ or $u = 9$. Then **$x = \pm 2$ or $x = \pm 3$**.

</div>

### Quadratic inequalities

Find the roots, then test the regions between them. For $(x - r_1)(x - r_2)$ with $r_1 < r_2$ and a positive leading coefficient: **"< 0" is between the roots**, **"> 0" is outside them**.

- $x^2 - x - 6 < 0$: $(x - 3)(x + 2) < 0$, so $-2 < x < 3$.
- $x^2 - 4 \ge 0$: $x \le -2$ or $x \ge 2$.

### Applications

<div class="box example">

**Example 6.** A rectangle is 3 m longer than it is wide, and its area is 70 m². Find its dimensions.

**Solution.** $w(w + 3) = 70$, so $w^2 + 3w - 70 = 0$ and $(w + 10)(w - 7) = 0$. A width cannot be negative, so $w = 7$: the rectangle is **7 m by 10 m**.

</div>

<div class="box example">

**Example 7.** A ball is thrown upward; its height after $t$ seconds is $h = -5t^2 + 20t$ meters. When does it land, and how high does it go?

**Solution.** It lands when $h = 0$: $-5t(t - 4) = 0$, so $t = 4$ s. The highest point is halfway between the roots, at $t = 2$: $h = -20 + 40 = $ **20 m**.

</div>

<div class="box try">

**Try it**

1. Solve $(2x + 1)^2 = 25$.
2. Solve $x^2 - 9x + 20 = 0$ and $3x^2 = 12x$.
3. Solve $x^2 - 4x - 1 = 0$ by completing the square.
4. Use the formula: $3x^2 + 5x - 1 = 0$.
5. Describe the roots of $4x^2 - 12x + 9 = 0$ and of $x^2 + x + 1 = 0$ without solving.
6. The roots of $2x^2 + kx - 6 = 0$ add up to 4. Find $k$ and the product of the roots.
7. Solve $\sqrt{x + 7} = x + 1$.
8. Solve $x^2 + 2x - 15 > 0$.
9. The product of two consecutive positive odd integers is 143. Find them.

</div>

<div class="answers">

**Answers.** 1. $2x + 1 = \pm 5$: $x = 2$ or $x = -3$. 2. $x = 4, 5$; $3x(x - 4) = 0$: $x = 0, 4$. 3. $(x - 2)^2 = 5$: $x = 2 \pm \sqrt{5}$. 4. $x = \frac{-5 \pm \sqrt{37}}{6}$. 5. $D = 144 - 144 = 0$: one repeated rational root ($\frac{3}{2}$). $D = 1 - 4 = -3$: two complex roots. 6. $-\frac{k}{2} = 4$, so $k = -8$; product $= \frac{-6}{2} = -3$. 7. $x + 7 = x^2 + 2x + 1$, so $x^2 + x - 6 = 0$: $x = 2$ or $x = -3$; $x = -3$ fails the check, so $x = 2$. 8. $(x + 5)(x - 3) > 0$: $x < -5$ or $x > 3$. 9. $n(n + 2) = 143$: $(n + 13)(n - 11) = 0$, so 11 and 13.

</div>

## Functions

### What a function is

A **relation** pairs inputs with outputs. A **function** is a relation in which **each input has exactly one output**. The set $\{(1, 2), (2, 3), (3, 2)\}$ is a function (two inputs may share an output). The set $\{(1, 2), (1, 4)\}$ is not, because input 1 has two outputs.

<div class="box key">

**Vertical line test:** a graph is a function if no vertical line crosses it more than once. A circle fails; a parabola $y = x^2$ passes.

</div>

### Function notation

$f(x)$ is read "$f$ of $x$" and means the output of $f$ for input $x$. It does **not** mean $f$ times $x$.

<div class="box example">

**Example 1.** If $f(x) = 2x^2 - 3x + 1$, find $f(-2)$ and $f(a + 1)$.

**Solution.** $f(-2) = 2(4) - 3(-2) + 1 = 8 + 6 + 1 = $ **15**. And $f(a + 1) = 2(a + 1)^2 - 3(a + 1) + 1 = 2a^2 + 4a + 2 - 3a - 3 + 1 = $ **$2a^2 + a$**.

</div>

### Domain, range, zeros and intercepts

- **Domain:** all inputs $x$ the function accepts.
- **Range:** all outputs $y$ it produces.
- **y-intercept:** the value of $f(0)$. **Zeros** (roots, x-intercepts): the inputs where $f(x) = 0$.

<div class="box key">

**Finding the domain.** Start with all real numbers, then remove:
- values that make a **denominator zero**;
- values that make the expression under an **even root negative**;
- values that make the input of a **logarithm zero or negative**.

</div>

<div class="box example">

**Example 2.** Find the domain of $f(x) = \dfrac{1}{x - 3}$, $g(x) = \sqrt{x - 2}$ and $h(x) = \sqrt{9 - x^2}$, and the range of $g$ and $h$.

**Solution.** $f$: all real numbers except 3. $g$: $x - 2 \ge 0$, so $x \ge 2$; outputs of a square root are never negative, so the range is $y \ge 0$. $h$: $9 - x^2 \ge 0$, so $-3 \le x \le 3$; the largest output is $\sqrt{9} = 3$ (at $x = 0$), so the range is $0 \le y \le 3$.

</div>

### Operations and composition

<div class="box key">

$(f \pm g)(x) = f(x) \pm g(x)$, $\;(fg)(x) = f(x)\,g(x)$, $\;\left(\dfrac{f}{g}\right)(x) = \dfrac{f(x)}{g(x)}$ with $g(x) \ne 0$.

**Composition:** $(f \circ g)(x) = f(g(x))$. Work from the inside out: apply $g$ first, then $f$.

</div>

<div class="box example">

**Example 3.** Let $f(x) = 2x + 1$ and $g(x) = x^2$. Find $(f \circ g)(x)$, $(g \circ f)(x)$ and $(f \circ g)(3)$.

**Solution.** $f(g(x)) = 2x^2 + 1$. $g(f(x)) = (2x + 1)^2 = 4x^2 + 4x + 1$. They differ: order matters. $(f \circ g)(3) = 2(9) + 1 = $ **19**.

</div>

### Inverse functions

The **inverse** $f^{-1}$ undoes $f$: if $f(2) = 7$, then $f^{-1}(7) = 2$. Only **one-to-one** functions (each output comes from one input) have inverses; their graphs pass the **horizontal line test**. The graph of $f^{-1}$ is the reflection of $f$ across the line $y = x$.

<div class="box key">

**To find $f^{-1}$:** write $y = f(x)$, swap $x$ and $y$, solve for $y$.

Note: $f^{-1}(x)$ is the inverse function, not $\dfrac{1}{f(x)}$.

</div>

<div class="box example">

**Example 4.** Find the inverse of $f(x) = 3x - 5$ and of $g(x) = \dfrac{2x + 1}{x - 3}$.

**Solution.** $x = 3y - 5$, so **$f^{-1}(x) = \dfrac{x + 5}{3}$**.

For $g$: $x = \frac{2y + 1}{y - 3}$, so $xy - 3x = 2y + 1$, $xy - 2y = 3x + 1$, $y(x - 2) = 3x + 1$, and **$g^{-1}(x) = \dfrac{3x + 1}{x - 2}$**.

</div>

### Even and odd functions

A function is **even** if $f(-x) = f(x)$; its graph is symmetric about the y-axis (like $x^2$, $|x|$, $\cos x$). It is **odd** if $f(-x) = -f(x)$; its graph is symmetric about the origin (like $x^3$, $\frac{1}{x}$, $\sin x$).

<div class="box try">

**Try it**

1. Is $\{(2, 5), (3, 5), (4, 6)\}$ a function? Is $\{(5, 2), (5, 3)\}$?
2. If $f(x) = x^2 - 4x$, find $f(-3)$ and $f(x + 2)$.
3. Find the domain: $\dfrac{x + 1}{x^2 - 9}$, $\;\sqrt{6 - 2x}$, $\;\dfrac{1}{\sqrt{x - 1}}$.
4. If $f(x) = x - 4$ and $g(x) = 3x^2$, find $(g \circ f)(x)$ and $(f \circ g)(-1)$.
5. Find $f^{-1}(x)$ for $f(x) = \dfrac{x - 1}{2}$, then check that $f(f^{-1}(5)) = 5$.
6. Is $f(x) = x^4 - 2x^2$ even, odd or neither?

</div>

<div class="answers">

**Answers.** 1. Yes; no. 2. $9 + 12 = 21$; $(x + 2)^2 - 4(x + 2) = x^2 - 4$. 3. $x \ne \pm 3$; $x \le 3$; $x > 1$. 4. $3(x - 4)^2 = 3x^2 - 24x + 48$; $g(-1) = 3$, $f(3) = -1$. 5. $f^{-1}(x) = 2x + 1$; $f^{-1}(5) = 11$ and $f(11) = 5$ ✓. 6. Even: $f(-x) = x^4 - 2x^2 = f(x)$.

</div>

## Graphs of Functions

### Parent functions and transformations

Learn the basic shapes, then move them.

| Function | Shape | Key facts |
|---|---|---|
| $y = x$ | straight line through the origin | slope 1 |
| $y = x^2$ | U-shaped parabola | vertex $(0, 0)$, range $y \ge 0$ |
| $y = x^3$ | S-shaped curve | passes through the origin |
| $y = \lvert x\rvert$ | V shape | vertex $(0, 0)$ |
| $y = \sqrt{x}$ | half of a sideways parabola | starts at $(0, 0)$, domain $x \ge 0$ |
| $y = \frac{1}{x}$ | two branches | asymptotes $x = 0$ and $y = 0$ |
| $y = b^x$ | exponential curve | passes $(0, 1)$, asymptote $y = 0$ |

<div class="box key">

**Transformations of $y = f(x)$**
- $y = f(x) + k$: shift **up** $k$ (down if $k < 0$).
- $y = f(x - h)$: shift **right** $h$ (note the minus sign: $f(x + 3)$ moves **left** 3).
- $y = -f(x)$: reflect across the **x-axis**. $y = f(-x)$: reflect across the **y-axis**.
- $y = a\,f(x)$: stretch vertically if $a > 1$, compress if $0 < a < 1$.

</div>

### Quadratic functions

<div class="box key">

- **Standard form** $y = ax^2 + bx + c$; **vertex form** $y = a(x - h)^2 + k$ with vertex $(h, k)$.
- The vertex has $x = -\dfrac{b}{2a}$; substitute to get its $y$.
- $a > 0$: opens **up**, the vertex is a **minimum**, range $y \ge k$. $a < 0$: opens **down**, the vertex is a **maximum**, range $y \le k$.
- The **axis of symmetry** is the vertical line $x = h$. The domain is all real numbers.

</div>

<div class="box example">

**Example 1.** Analyze $y = x^2 - 6x + 5$.

**Solution.** Vertex: $x = \frac{6}{2} = 3$, $y = 9 - 18 + 5 = -4$, so $(3, -4)$, a minimum since $a = 1 > 0$. Vertex form: $y = (x - 3)^2 - 4$. Zeros: $(x - 1)(x - 5) = 0$, so $x = 1$ and $x = 5$. y-intercept: 5. Range: $y \ge -4$.

</div>

<div class="fig">
<svg viewBox="0 0 300 260" width="270"><line x1="20" y1="170" x2="288" y2="170" stroke="#1b2233" stroke-width="1.4"/><line x1="60" y1="250" x2="60" y2="18" stroke="#1b2233" stroke-width="1.4"/><line x1="150" y1="30" x2="150" y2="245" stroke="#6a3fc6" stroke-dasharray="4 4"/><path d="M45 46 Q150 413.75 255 46" fill="none" stroke="#2f5fd0" stroke-width="2.4"/><g fill="#b42335"><circle cx="150" cy="230" r="4"/><circle cx="90" cy="170" r="4"/><circle cx="210" cy="170" r="4"/><circle cx="60" cy="95" r="4"/></g><g font-family="Segoe UI, Arial" font-size="11" fill="#1b2233"><text x="158" y="243">vertex (3, −4)</text><text x="76" y="188">(1, 0)</text><text x="214" y="188">(5, 0)</text><text x="66" y="92">(0, 5)</text><text x="156" y="42" fill="#6a3fc6">x = 3</text><text x="280" y="186">x</text><text x="66" y="26">y</text></g></svg>
<div class="cap">The parabola y = x² − 6x + 5 with its vertex, zeros, y-intercept and axis of symmetry.</div>
</div>

<div class="box example">

**Example 2.** A farmer has 100 m of fence to enclose a rectangle beside a river (no fence on the river side). What dimensions give the largest area?

**Solution.** Let the two sides perpendicular to the river be $x$. The side parallel to the river is $100 - 2x$, and the area is $A = x(100 - 2x) = -2x^2 + 100x$. The vertex is at $x = -\frac{100}{2(-2)} = 25$. So **25 m by 50 m**, for an area of **1,250 m²**.

</div>

### Other graphs worth knowing

**Absolute value** $y = a|x - h| + k$: a V with vertex $(h, k)$, opening up if $a > 0$.

**Rational functions** $y = \dfrac{p(x)}{q(x)}$:
- **Vertical asymptotes** where the simplified denominator is 0.
- **Horizontal asymptote:** if the top's degree is less than the bottom's, it is $y = 0$. If the degrees are equal, it is $y = $ (leading coefficient of the top) ÷ (leading coefficient of the bottom). If the top's degree is greater, there is none.
- A factor that cancels makes a **hole**, not an asymptote: $\frac{x^2 - 1}{x - 1} = x + 1$ with a hole at $x = 1$.

Example: $f(x) = \dfrac{2x + 1}{x - 3}$ has a vertical asymptote $x = 3$ and a horizontal asymptote $y = 2$.

**Piecewise functions** use different rules on different intervals.
$$f(x) = \begin{cases} x + 2 & \text{if } x < 0 \\ x^2 & \text{if } x \ge 0 \end{cases}$$
To evaluate, pick the rule whose condition the input meets: $f(-3) = -1$; $f(2) = 4$.

<div class="box try">

**Try it**

1. Describe how $y = (x + 2)^2 - 5$ is obtained from $y = x^2$, and give its vertex and range.
2. Find the vertex of $y = -2x^2 + 8x - 3$. Is it a maximum or minimum?
3. Two numbers add up to 30. What is the largest possible value of their product?
4. Give the asymptotes of $y = \dfrac{3x}{x + 4}$ and of $y = \dfrac{5}{x^2 - 1}$.
5. Where is the hole in $y = \dfrac{x^2 - 4}{x - 2}$?
6. For the piecewise function above, find $f(0)$ and $f(-0.5)$.

</div>

<div class="answers">

**Answers.** 1. Shift left 2 and down 5; vertex $(-2, -5)$; range $y \ge -5$. 2. $x = 2$, $y = -8 + 16 - 3 = 5$: $(2, 5)$, a maximum. 3. $15 \times 15 = 225$. 4. $x = -4$ and $y = 3$; $x = \pm 1$ and $y = 0$. 5. At $x = 2$ (the graph is $y = x + 2$ with the point $(2, 4)$ missing). 6. $f(0) = 0$; $f(-0.5) = 1.5$.

</div>

## Exponential and Logarithmic Functions

### Exponential functions

An **exponential function** has the variable in the exponent: $f(x) = b^x$ with $b > 0$ and $b \ne 1$.
- If $b > 1$, it shows **growth**; if $0 < b < 1$, **decay**.
- Every graph passes through $(0, 1)$, has domain all real numbers, range $y > 0$, and the horizontal asymptote $y = 0$.
- The special base $e \approx 2.71828$ appears in natural growth and continuous interest.

**Solving by matching bases.** If $b^m = b^n$, then $m = n$.
- $2^{x + 1} = 32 = 2^5$, so $x + 1 = 5$ and $x = 4$.
- $9^x = 27$: $3^{2x} = 3^3$, so $x = \frac{3}{2}$.
- $\left(\frac{1}{4}\right)^x = 8$: $2^{-2x} = 2^3$, so $x = -\frac{3}{2}$.

<div class="box key">

**Growth and decay models**
- Growing by a rate $r$ per period: $A = A_0(1 + r)^t$. Decaying: $A = A_0(1 - r)^t$.
- Doubling every $d$ units of time: $A = A_0 \cdot 2^{t/d}$.
- **Half-life** $h$: $A = A_0\left(\frac{1}{2}\right)^{t/h}$.

</div>

<div class="box example">

**Example 1.** A sample of 80 g has a half-life of 5 years. How much is left after 15 years? A culture of 500 bacteria doubles every 3 hours. How many after 12 hours?

**Solution.** 15 years is 3 half-lives: $80 \times \left(\frac{1}{2}\right)^3 = $ **10 g**. 12 hours is 4 doublings: $500 \times 2^4 = $ **8,000**.

</div>

### Logarithms

A **logarithm** answers "what exponent?" $\log_b x$ is the power you raise $b$ to in order to get $x$.

<div class="box key">

$$\log_b x = y \quad \text{exactly when} \quad b^y = x \qquad (b > 0,\ b \ne 1,\ x > 0)$$

- $\log x$ with no base means base 10 (the **common log**); $\ln x$ means base $e$ (the **natural log**).
- $\log_b 1 = 0$, $\;\log_b b = 1$, $\;\log_b b^x = x$, $\;b^{\log_b x} = x$.
- You cannot take the log of zero or a negative number.

</div>

Examples: $\log_2 8 = 3$ because $2^3 = 8$; $\log 1000 = 3$; $\log_5 \frac{1}{25} = -2$; $\log_9 3 = \frac{1}{2}$.

<div class="box key">

**Laws of logarithms**

| Law | Rule |
|---|---|
| Product | $\log_b(mn) = \log_b m + \log_b n$ |
| Quotient | $\log_b\left(\dfrac{m}{n}\right) = \log_b m - \log_b n$ |
| Power | $\log_b(m^n) = n\log_b m$ |
| Change of base | $\log_a b = \dfrac{\log_x b}{\log_x a}$ for any base $x$ |

</div>

<div class="box example">

**Example 2.** Simplify $\log 2 + \log 50$, $\;\log_3 54 - \log_3 2$, $\;2\log 5 + \log 4$ and $\log_4 8$.

**Solution.** $\log(2 \times 50) = \log 100 = $ **2**. $\log_3 27 = $ **3**. $\log 25 + \log 4 = \log 100 = $ **2**. $\frac{\log_2 8}{\log_2 4} = $ **$\frac{3}{2}$**.

</div>

<div class="box warn">

$\log(m + n) \ne \log m + \log n$, and $\dfrac{\log m}{\log n} \ne \log\dfrac{m}{n}$. The laws only turn products, quotients and powers *inside* a log into sums, differences and multiples.

</div>

### Solving logarithmic and exponential equations

<div class="box example">

**Example 3.** Solve $\log_2(x + 3) = 4$, $\;\log x + \log(x - 3) = 1$ and $3^x = 20$.

**Solution.**
- Rewrite as an exponent: $x + 3 = 2^4 = 16$, so **$x = 13$**.
- Combine: $\log[x(x - 3)] = 1$, so $x^2 - 3x = 10$ and $x = 5$ or $x = -2$. A log of a negative number is undefined, so **$x = 5$** only.
- Take logs: $x = \dfrac{\log 20}{\log 3} = \log_3 20 \approx 2.73$.

</div>

<div class="box tip">

Tests often give $\log 2 \approx 0.3010$ and $\log 3 \approx 0.4771$. Build others from them: $\log 6 = 0.7781$; $\log 4 = 0.6020$; $\log 12 = \log 4 + \log 3 = 1.0791$; $\log 5 = \log\frac{10}{2} = 1 - 0.3010 = 0.6990$.

</div>

The graph of $y = \log_b x$ is the reflection of $y = b^x$ across $y = x$: it passes through $(1, 0)$, has domain $x > 0$, and the vertical asymptote $x = 0$.

<div class="box try">

**Try it**

1. Solve $4^{x - 1} = 64$ and $25^x = \frac{1}{125}$.
2. Write $\log_3 81 = 4$ in exponential form, and $10^{-2} = 0.01$ in logarithmic form.
3. Evaluate $\log_2 \frac{1}{32}$, $\log 0.001$ and $\ln e^5$.
4. Write as a single log: $3\log x - \log y + \log 2$.
5. Solve $\log_5(2x - 1) = 2$ and $\log_3 x + \log_3(x + 6) = 3$.
6. Given $\log 2 \approx 0.3010$ and $\log 3 \approx 0.4771$, find $\log 18$.
7. A car worth ₱800,000 loses 20% of its value each year. What is it worth after 2 years?

</div>

<div class="answers">

**Answers.** 1. $4^{x - 1} = 4^3$, $x = 4$; $5^{2x} = 5^{-3}$, $x = -\frac{3}{2}$. 2. $3^4 = 81$; $\log 0.01 = -2$. 3. −5; −3; 5. 4. $\log\dfrac{2x^3}{y}$. 5. $2x - 1 = 25$, $x = 13$; $x(x + 6) = 27$, so $x = 3$ (reject $-9$). 6. $\log 2 + 2\log 3 = 0.3010 + 0.9542 = 1.2552$. 7. $800{,}000 \times 0.8^2 = $ ₱512,000.

</div>

## Sequences and Series

A **sequence** is an ordered list of numbers, its **terms**: $a_1, a_2, a_3, \ldots$ A **series** is the sum of terms of a sequence.

### Arithmetic sequences

Each term is the previous one **plus** a fixed **common difference** $d$: 5, 9, 13, 17, … has $d = 4$.

<div class="box key">

$$a_n = a_1 + (n - 1)d \qquad S_n = \frac{n}{2}(a_1 + a_n) = \frac{n}{2}\left[2a_1 + (n - 1)d\right]$$

The **arithmetic mean** of $a$ and $b$ is $\frac{a + b}{2}$.

</div>

<div class="box example">

**Example 1.** For 5, 9, 13, …, find the 20th term and the sum of the first 20 terms. How many terms are in 7, 11, 15, …, 203?

**Solution.** $a_{20} = 5 + 19(4) = $ **81**. $S_{20} = \frac{20}{2}(5 + 81) = $ **860**. For the second: $203 = 7 + (n - 1)4$, so $n - 1 = 49$ and **$n = 50$ terms**.

</div>

<div class="box tip">

**Gauss's trick.** $1 + 2 + 3 + \cdots + 100$: pair the first and last terms ($1 + 100$, $2 + 99$, …), giving 50 pairs of 101: $5{,}050$. In general, $1 + 2 + \cdots + n = \frac{n(n + 1)}{2}$, and the sum of the first $n$ odd numbers is $n^2$.

</div>

### Geometric sequences

Each term is the previous one **times** a fixed **common ratio** $r$: 3, 6, 12, 24, … has $r = 2$.

<div class="box key">

$$a_n = a_1 r^{\,n - 1} \qquad S_n = \frac{a_1(1 - r^n)}{1 - r} \quad (r \ne 1)$$

**Infinite geometric series:** if $-1 < r < 1$, the sum of all the terms is
$$S_\infty = \frac{a_1}{1 - r}$$
If $|r| \ge 1$, the infinite sum does not exist. The **geometric mean** of $a$ and $b$ is $\sqrt{ab}$.

</div>

<div class="box warn">

Some cheat sheets label the infinite-sum formula $S_n$. It is the sum of **all infinitely many** terms ($S_\infty$), and it only works when $|r| < 1$.

</div>

<div class="box example">

**Example 2.** For 3, 6, 12, …, find the 8th term and the sum of the first 8 terms. Then find $12 + 6 + 3 + 1.5 + \cdots$.

**Solution.** $a_8 = 3 \cdot 2^7 = $ **384**. $S_8 = \frac{3(1 - 2^8)}{1 - 2} = \frac{3(-255)}{-1} = $ **765**. The infinite series has $r = \frac{1}{2}$: $S_\infty = \frac{12}{1 - \frac{1}{2}} = $ **24**.

</div>

<div class="box example">

**Example 3.** A ball dropped from 10 m rebounds to $\frac{3}{5}$ of its previous height each time. What total distance does it travel before coming to rest?

**Solution.** It falls 10 m, then goes up and down: $2(6 + 3.6 + 2.16 + \cdots)$. The bracket is an infinite series with $a_1 = 6$ and $r = 0.6$: $\frac{6}{0.4} = 15$. Total: $10 + 2(15) = $ **40 m**.

</div>

### Other patterns and sigma notation

- **Fibonacci:** 1, 1, 2, 3, 5, 8, 13, 21, … (each term is the sum of the two before it).
- **Squares** 1, 4, 9, 16, …; **cubes** 1, 8, 27, 64, …; **triangular numbers** 1, 3, 6, 10, 15, … (the $n$th is $\frac{n(n + 1)}{2}$).
- A **harmonic sequence** is made of the reciprocals of an arithmetic sequence: $1, \frac{1}{2}, \frac{1}{3}, \frac{1}{4}, \ldots$

**Sigma notation** writes a sum compactly: $\sum_{k=1}^{5}(2k - 1) = 1 + 3 + 5 + 7 + 9 = 25$.

<div class="box try">

**Try it**

1. Find the 15th term of 50, 46, 42, ….
2. Find the sum of all multiples of 3 from 3 to 300.
3. The 4th term of an arithmetic sequence is 17 and the 10th is 47. Find $a_1$ and $d$.
4. Find the 6th term of 2, −6, 18, ….
5. Find the sum of the first 6 terms of 1, 3, 9, ….
6. Find $27 + 9 + 3 + 1 + \cdots$.
7. A theater has 20 seats in the first row and 2 more in each row behind it. How many seats are in 15 rows?
8. Insert the geometric mean between 4 and 36.

</div>

<div class="answers">

**Answers.** 1. $50 + 14(-4) = -6$. 2. 100 terms: $\frac{100}{2}(3 + 300) = 15{,}150$. 3. $6d = 30$, so $d = 5$ and $a_1 = 17 - 15 = 2$. 4. $r = -3$: $2(-3)^5 = -486$. 5. $\frac{1 - 3^6}{1 - 3} = \frac{-728}{-2} = 364$. 6. $\frac{27}{1 - \frac{1}{3}} = 40.5$. 7. $\frac{15}{2}[40 + 14(2)] = 510$. 8. $\sqrt{144} = 12$ (and −12 also works).

</div>
