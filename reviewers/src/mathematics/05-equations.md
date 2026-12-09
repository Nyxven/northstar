## Linear Equations in One Variable

### What solving means

An **equation** says two expressions are equal. A **solution** is a value of the variable that makes it true: $x = 8$ solves $5x - 7 = 3x + 9$ because both sides become 33. Think of an equation as a balanced scale: whatever you do to one side, do to the other, and it stays balanced.

<div class="box key">

**Steps for a linear equation**
1. Clear fractions or decimals by multiplying both sides by the LCD or a power of 10 (optional, but it helps).
2. Simplify each side: distribute, then combine like terms.
3. Move the variable terms to one side and the numbers to the other (add or subtract the same thing on both sides).
4. Divide both sides by the coefficient of the variable.
5. Check by substituting into the **original** equation.

</div>

<div class="box example">

**Example 1.** Solve $4(2x - 3) - 5 = 3(x + 1)$.

**Solution.** Distribute: $8x - 12 - 5 = 3x + 3$, so $8x - 17 = 3x + 3$. Subtract $3x$: $5x - 17 = 3$. Add 17: $5x = 20$. Divide: **$x = 4$**. Check: left $4(5) - 5 = 15$, right $3(5) = 15$. ✓

</div>

<div class="box example">

**Example 2.** Solve $\dfrac{x}{3} + \dfrac{x - 1}{4} = 5$ and $0.2x + 1.5 = 0.05x + 3$.

**Solution.** Multiply the first by the LCD 12: $4x + 3(x - 1) = 60$, so $7x - 3 = 60$ and **$x = 9$**.

Multiply the second by 100: $20x + 150 = 5x + 300$, so $15x = 150$ and **$x = 10$**.

</div>

<div class="box warn">

**When you multiply to clear fractions, multiply every term**, including whole numbers on either side, and put parentheses around numerators with more than one term. In Example 2, $\frac{x - 1}{4} \times 12 = 3(x - 1)$, not $3x - 1$.

</div>

### No solution and infinitely many solutions

If the variable disappears:
- a **false** statement means **no solution**: $2(x + 3) = 2x + 5$ becomes $6 = 5$;
- a **true** statement means **every number** is a solution (an identity): $3(x - 1) = 3x - 3$ becomes $-3 = -3$.

### Equations with the variable in a denominator

Multiply by the LCD, solve, then **reject any answer that makes a denominator zero**.

<div class="box example">

**Example 3.** Solve $\dfrac{3}{x} + \dfrac{1}{2} = 2$.

**Solution.** LCD $2x$: $6 + x = 4x$, so $3x = 6$ and **$x = 2$**. It does not make a denominator zero, so it stands. Check: $\frac{3}{2} + \frac{1}{2} = 2$. ✓

</div>

### Literal equations (formulas)

To solve a formula for one letter, treat every other letter as a number and isolate the one you want.

<div class="box example">

**Example 4.** Solve $A = \frac{1}{2}bh$ for $h$, $P = 2l + 2w$ for $w$, and $F = \frac{9}{5}C + 32$ for $C$.

**Solution.**
- Multiply by 2: $2A = bh$, so $h = \dfrac{2A}{b}$.
- Subtract $2l$: $P - 2l = 2w$, so $w = \dfrac{P - 2l}{2}$.
- Subtract 32: $F - 32 = \frac{9}{5}C$; multiply by $\frac{5}{9}$: $C = \frac{5}{9}(F - 32)$.

</div>

<div class="box try">

**Try it**

1. $7 - 3(x - 2) = 2x - 12$
2. $\dfrac{2x + 1}{3} - \dfrac{x - 2}{2} = 2$
3. $0.4(x - 5) = 0.1x + 1$
4. $5(x + 2) - 3 = 5x + 7$. How many solutions?
5. $\dfrac{4}{x - 1} = \dfrac{6}{x + 2}$
6. Solve $V = \pi r^2 h$ for $h$, and $y = mx + b$ for $x$.

</div>

<div class="answers">

**Answers.** 1. $13 - 3x = 2x - 12$, so $5x = 25$, $x = 5$. 2. $\times 6$: $4x + 2 - 3x + 6 = 12$, so $x = 4$. 3. $0.4x - 2 = 0.1x + 1$, $0.3x = 3$, $x = 10$. 4. $5x + 7 = 5x + 7$ is always true: infinitely many. 5. $4(x + 2) = 6(x - 1)$, so $4x + 8 = 6x - 6$, $x = 7$. 6. $h = \dfrac{V}{\pi r^2}$; $x = \dfrac{y - b}{m}$.

</div>

## Word Problems

Most entrance-test math is word problems. The algebra is usually easy; the hard part is turning words into an equation. Use the same five steps every time.

<div class="box key">

1. **Read** the whole problem. What is asked?
2. **Name** the unknown with a letter. Write the other quantities in terms of it.
3. **Write** an equation from a fact in the problem (a total, an equal amount, a formula).
4. **Solve** it.
5. **Check** the answer against the words, and answer the question that was asked (in the right units).

</div>

### Number and consecutive integer problems

<div class="box example">

**Example 1.** The sum of four consecutive even integers is 108. Find them.

**Solution.** Let them be $n$, $n + 2$, $n + 4$, $n + 6$. Then $4n + 12 = 108$, so $4n = 96$ and $n = 24$. The integers are **24, 26, 28, 30**.

</div>

<div class="box tip">

For consecutive numbers, the middle one is the average: $108 \div 4 = 27$, so the four even numbers sit around 27: 24, 26, 28, 30.

</div>

### Age problems

Use a table with a row for each person and columns for **now**, **past** and **future**. Everyone ages by the same number of years.

<div class="box example">

**Example 2.** A father is 4 times as old as his son. In 20 years he will be twice as old as his son. How old are they now?

**Solution.**

| | Now | In 20 years |
|---|---|---|
| Son | $s$ | $s + 20$ |
| Father | $4s$ | $4s + 20$ |

"Twice as old" in 20 years: $4s + 20 = 2(s + 20)$, so $4s + 20 = 2s + 40$, $2s = 20$ and $s = 10$. The son is **10** and the father is **40**. Check: in 20 years they are 30 and 60, and 60 is twice 30. ✓

</div>

### Coin and money problems

<div class="box example">

**Example 3.** A coin purse holds only ₱5 and ₱10 coins: 30 coins worth ₱220 in all. How many of each?

**Solution.** Let $x$ be the number of ₱5 coins, so there are $30 - x$ ₱10 coins. Value: $5x + 10(30 - x) = 220$, so $300 - 5x = 220$ and $x = 16$. There are **16 five-peso coins and 14 ten-peso coins**. Check: $80 + 140 = 220$. ✓

</div>

### Mixture problems

The key fact: **amount of pure substance (or value) before mixing = amount after**.

<div class="box example">

**Example 4.** How many liters of a 20% acid solution must be added to 10 liters of a 50% solution to make a 30% solution?

**Solution.** Let $x$ be the liters of 20% solution. Pure acid: $0.20x + 0.50(10) = 0.30(x + 10)$. So $0.2x + 5 = 0.3x + 3$, giving $0.1x = 2$ and **$x = 20$ liters**. Check: $4 + 5 = 9$ L of acid in 30 L, and $9 \div 30 = 30\%$. ✓

</div>

<div class="box example">

**Example 5.** Coffee worth ₱300 per kilo is mixed with coffee worth ₱450 per kilo to make 30 kilos worth ₱400 per kilo. How much of each?

**Solution.** Let $x$ kg be the ₱300 coffee: $300x + 450(30 - x) = 400(30)$, so $13{,}500 - 150x = 12{,}000$ and $x = 10$. Use **10 kg of the ₱300 coffee and 20 kg of the ₱450 coffee**.

</div>

### Work problems

If a job takes someone $a$ hours, they do $\frac{1}{a}$ of it per hour. **Rates add** when people work together.

<div class="box key">

$$\frac{1}{a} + \frac{1}{b} = \frac{1}{t} \qquad\text{so}\qquad t = \frac{ab}{a + b}$$

where $t$ is the time working together. A pipe that **empties** works against the others, so subtract its rate.

</div>

<div class="box example">

**Example 6.** Ana can paint a room in 6 hours and Ben in 3 hours. How long together? Separately, a pipe fills a tank in 4 hours and a drain empties it in 6 hours. With both open, how long to fill it?

**Solution.** Together: $\frac{1}{6} + \frac{1}{3} = \frac{1}{6} + \frac{2}{6} = \frac{1}{2}$ of the room per hour, so **2 hours** (or $\frac{6 \times 3}{6 + 3} = 2$). Tank: $\frac{1}{4} - \frac{1}{6} = \frac{3}{12} - \frac{2}{12} = \frac{1}{12}$ per hour, so **12 hours**.

</div>

### Motion problems

<div class="box key">

**Distance = rate × time**, $d = rt$. Also $r = \frac{d}{t}$ and $t = \frac{d}{r}$. Keep units consistent (km with km/h and hours).

- **Opposite directions:** their distances add.
- **Same direction, catching up:** the distances are equal when one catches the other.
- **With a current or wind:** downstream speed $= b + c$; upstream speed $= b - c$.
- **Average speed** $= \dfrac{\text{total distance}}{\text{total time}}$, not the average of the speeds.

</div>

<div class="box example">

**Example 7.** Two buses leave the same terminal at the same time, going in opposite directions at 60 km/h and 75 km/h. When will they be 405 km apart?

**Solution.** Each hour they separate by $60 + 75 = 135$ km. $135t = 405$, so **$t = 3$ hours**.

</div>

<div class="box example">

**Example 8.** A car leaves at 40 km/h. Two hours later, a second car follows on the same road at 60 km/h. How long until it catches up?

**Solution.** Let $t$ be the second car's time. The first car has driven $t + 2$ hours. Equal distances: $60t = 40(t + 2)$, so $20t = 80$ and **$t = 4$ hours** (both have gone 240 km).

</div>

<div class="box example">

**Example 9.** You drive to a town at 60 km/h and back at 40 km/h. What is your average speed for the round trip?

**Solution.** Pick a distance, say 120 km each way. Going takes 2 h, returning takes 3 h. Average speed $= \frac{240}{5} = $ **48 km/h**, not 50. For equal distances, the average speed is $\frac{2ab}{a + b} = \frac{2(60)(40)}{100} = 48$.

</div>

<div class="box example">

**Example 10.** A boat goes 36 km downstream in 2 hours and comes back in 3 hours. Find the speed of the boat in still water and of the current.

**Solution.** Downstream speed $36 \div 2 = 18 = b + c$; upstream $36 \div 3 = 12 = b - c$. Adding: $2b = 30$, so **$b = 15$ km/h** and **$c = 3$ km/h**.

</div>

### Investment and geometry problems

<div class="box example">

**Example 11.** ₱50,000 is split between an account paying 4% and one paying 6% a year. The total interest is ₱2,600 a year. How much is in each?

**Solution.** Let $x$ be the amount at 4%: $0.04x + 0.06(50{,}000 - x) = 2{,}600$, so $3{,}000 - 0.02x = 2{,}600$ and $x = 20{,}000$. **₱20,000 at 4% and ₱30,000 at 6%**.

</div>

<div class="box example">

**Example 12.** A rectangle's length is 3 cm more than twice its width, and its perimeter is 42 cm. Find its dimensions.

**Solution.** Width $w$, length $2w + 3$. Perimeter: $2(2w + 3) + 2w = 42$, so $6w + 6 = 42$ and $w = 6$. The rectangle is **6 cm by 15 cm**.

</div>

<div class="box try">

**Try it**

1. One number is 5 less than three times another, and their sum is 47. Find the numbers.
2. Maria is 6 years older than her brother. Five years ago she was twice as old as he was. How old is each now?
3. A jar of ₱1 and ₱5 coins has 52 coins worth ₱136. How many ₱5 coins are there?
4. How many grams of pure gold must be added to 60 g of an alloy that is 50% gold to make an alloy that is 60% gold?
5. A faucet fills a basin in 12 minutes and a second faucet in 18 minutes. How long with both?
6. Two cyclists start 66 km apart and ride toward each other at 12 km/h and 10 km/h. When do they meet?
7. A plane flies 1,200 km with the wind in 2 hours and returns against the wind in 2.5 hours. Find the wind speed.
8. The length of a rectangle is twice its width. If the length is cut by 4 and the width increased by 3, it becomes a square. Find the original dimensions.

</div>

<div class="answers">

**Answers.** 1. $x + (3x - 5) = 47$, $x = 13$: 13 and 34. 2. Brother $b$, Maria $b + 6$: $b + 1 = 2(b - 5)$, so $b = 11$; Maria is 17. 3. $(52 - f) + 5f = 136$, $4f = 84$, $f = 21$. 4. $x + 30 = 0.6(60 + x)$, $0.4x = 6$, $x = 15$ g. 5. $\frac{12 \times 18}{30} = 7.2$ minutes (7 min 12 s). 6. $22t = 66$, $t = 3$ hours. 7. With wind 600 km/h, against 480 km/h; wind $= (600 - 480) \div 2 = 60$ km/h. 8. $2w - 4 = w + 3$, $w = 7$: 7 by 14.

</div>

## Inequalities and Absolute Value

### Inequality symbols and graphs

| Symbol | Meaning | Number line |
|---|---|---|
| $x < 3$ | less than | open circle at 3, shade left |
| $x \le 3$ | less than or equal to | closed (filled) circle at 3, shade left |
| $x > 3$ | greater than | open circle, shade right |
| $x \ge 3$ | greater than or equal to | closed circle, shade right |

**Interval notation** uses parentheses for "not included" and brackets for "included": $x \ge -2$ is $[-2, \infty)$; $-1 < x \le 4$ is $(-1, 4]$. Infinity always gets a parenthesis.

### Solving linear inequalities

Solve like an equation, with one extra rule.

<div class="box key">

**When you multiply or divide both sides by a negative number, reverse the inequality sign.**

Other properties: if $a < b$ and $b < c$, then $a < c$. Adding or subtracting the same number keeps the direction: if $a < b$, then $a + c < b + c$. Multiplying by a positive $c$ keeps it ($ac < bc$); by a negative $c$ reverses it ($ac > bc$).

</div>

<div class="box example">

**Example 1.** Solve $-3x + 5 > 17$ and $\dfrac{x}{2} - 1 \le \dfrac{x + 4}{3}$.

**Solution.** First: $-3x > 12$. Divide by $-3$ and **reverse**: **$x < -4$**.

Second: multiply by 6: $3x - 6 \le 2x + 8$, so **$x \le 14$**.

</div>

**Compound inequalities.** "And" inequalities can be solved all at once: $-2 \le 2x + 4 < 10$ gives $-6 \le 2x < 6$ and $-3 \le x < 3$. "Or" inequalities are solved separately and the answers combined.

### Absolute value equations

$|x|$ is the distance from 0, so $|x| = 5$ means $x = 5$ or $x = -5$.

<div class="box example">

**Example 2.** Solve $|2x - 3| = 7$.

**Solution.** Either $2x - 3 = 7$, giving $x = 5$, or $2x - 3 = -7$, giving $x = -2$. **$x = 5$ or $x = -2$**. (An equation like $|x + 1| = -4$ has **no solution**: a distance cannot be negative.)

</div>

### Absolute value inequalities

<div class="box key">

For $b > 0$:
- $|x| < b$ means $-b < x < b$ (**less than: "and", between**).
- $|x| > b$ means $x < -b$ **or** $x > b$ (**greater than: "or", outside**).

</div>

<div class="box example">

**Example 3.** Solve $|x - 4| < 3$ and $|2x + 1| \ge 5$.

**Solution.** First: $-3 < x - 4 < 3$, so **$1 < x < 7$**. Second: $2x + 1 \ge 5$ or $2x + 1 \le -5$, so **$x \ge 2$ or $x \le -3$**.

</div>

<div class="box example">

**Example 4.** A taxi charges ₱45 flag-down plus ₱13.50 per kilometer. You have ₱300. How many whole kilometers can you ride?

**Solution.** $45 + 13.5d \le 300$, so $13.5d \le 255$ and $d \le 18.9$. You can ride at most **18 km**.

</div>

<div class="box try">

**Try it**

1. Solve $5 - 2x \ge 11$ and write the answer in interval notation.
2. Solve $-4 < 3x + 2 \le 11$.
3. Solve $|3x + 6| = 12$.
4. Solve $|x + 2| \le 5$ and $|1 - x| > 3$.
5. Which values of $x$ make $|x| < -1$ true?
6. A student has grades of 85, 88 and 79. What must she get on the fourth exam to average at least 85?

</div>

<div class="answers">

**Answers.** 1. $-2x \ge 6$, $x \le -3$: $(-\infty, -3]$. 2. $-6 < 3x \le 9$, so $-2 < x \le 3$. 3. $x = 2$ or $x = -6$. 4. $-7 \le x \le 3$; $1 - x > 3$ or $1 - x < -3$, so $x < -2$ or $x > 4$. 5. None. 6. $\frac{252 + g}{4} \ge 85$, so $g \ge 88$.

</div>

## The Coordinate Plane and Lines

### The plane

Two number lines cross at right angles at the **origin** $(0, 0)$: the horizontal **x-axis** and the vertical **y-axis**. A point is an **ordered pair** $(x, y)$: go $x$ units right (left if negative), then $y$ units up (down if negative). The axes split the plane into four **quadrants**, numbered counterclockwise.

<div class="fig">
<svg viewBox="0 0 300 260" width="270"><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#1b2233"/></marker></defs><g stroke="#e3e7f1"><path d="M30 30V230M60 30V230M90 30V230M120 30V230M180 30V230M210 30V230M240 30V230M270 30V230M30 40H270M30 70H270M30 100H270M30 160H270M30 190H270M30 220H270"/></g><line x1="20" y1="130" x2="282" y2="130" stroke="#1b2233" stroke-width="1.6" marker-end="url(#ar)"/><line x1="150" y1="240" x2="150" y2="18" stroke="#1b2233" stroke-width="1.6" marker-end="url(#ar)"/><g font-family="Segoe UI, Arial" font-size="12" fill="#1b2233"><text x="284" y="146">x</text><text x="158" y="22">y</text><text x="180" y="52" fill="#2f5fd0" font-weight="bold">I (+, +)</text><text x="55" y="70" fill="#2f5fd0" font-weight="bold">II (−, +)</text><text x="55" y="200" fill="#2f5fd0" font-weight="bold">III (−, −)</text><text x="200" y="200" fill="#2f5fd0" font-weight="bold">IV (+, −)</text><text x="154" y="146" font-size="11">0</text></g><circle cx="240" cy="70" r="4" fill="#b42335"/><text x="232" y="90" font-family="Segoe UI, Arial" font-size="11" fill="#b42335">(3, 2)</text></svg>
<div class="cap">Quadrants and the signs of (x, y) in each. The point (3, 2) is in Quadrant I (each grid square is 1 unit here, 30 px).</div>
</div>

### Distance and midpoint

<div class="box key">

For points $P_1(x_1, y_1)$ and $P_2(x_2, y_2)$:
$$d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2} \qquad M = \left(\frac{x_1 + x_2}{2}, \frac{y_1 + y_2}{2}\right)$$
The distance formula is the Pythagorean theorem on the coordinate plane.

</div>

<div class="box example">

**Example 1.** Find the distance and midpoint between $(-2, 1)$ and $(4, 9)$.

**Solution.** $d = \sqrt{6^2 + 8^2} = \sqrt{100} = $ **10**. $M = \left(\frac{-2 + 4}{2}, \frac{1 + 9}{2}\right) = $ **$(1, 5)$**.

</div>

### Slope

The **slope** measures steepness: rise over run.
$$m = \frac{y_2 - y_1}{x_2 - x_1}$$

| Slope | The line |
|---|---|
| positive | rises from left to right |
| negative | falls from left to right |
| zero | is horizontal ($y = k$) |
| undefined | is vertical ($x = h$); the run is zero |

Example: through $(1, -2)$ and $(4, 7)$, $m = \frac{7 - (-2)}{4 - 1} = \frac{9}{3} = 3$.

### Equations of a line

<div class="box key">

| Form | Equation | Use it when you know |
|---|---|---|
| Slope-intercept | $y = mx + b$ | the slope $m$ and the y-intercept $b$ |
| Point-slope | $y - y_1 = m(x - x_1)$ | the slope and one point |
| Standard (general) | $Ax + By + C = 0$ | slope $= -\frac{A}{B}$, y-intercept $= -\frac{C}{B}$ |
| Intercept form | $\frac{x}{a} + \frac{y}{b} = 1$ | the x-intercept $a$ and y-intercept $b$ |
| Horizontal / vertical | $y = k$ / $x = h$ | |

</div>

<div class="box example">

**Example 2.** Find the line through $(1, 2)$ and $(3, 8)$ in slope-intercept form.

**Solution.** $m = \frac{8 - 2}{3 - 1} = 3$. Point-slope with $(1, 2)$: $y - 2 = 3(x - 1)$, so **$y = 3x - 1$**. Check with $(3, 8)$: $3(3) - 1 = 8$. ✓

</div>

**Intercepts.** Set $y = 0$ to find the x-intercept, and $x = 0$ for the y-intercept. For $2x + 3y = 12$: x-intercept 6, y-intercept 4.

<div class="box tip">

When a line crosses both axes away from the origin, its slope is $-\dfrac{\text{y-intercept}}{\text{x-intercept}}$. For $2x + 3y = 12$: $-\frac{4}{6} = -\frac{2}{3}$.

</div>

### Parallel and perpendicular lines

<div class="box key">

- **Parallel** lines have **equal** slopes: $m_1 = m_2$.
- **Perpendicular** lines have slopes that are **negative reciprocals**: $m_1 \cdot m_2 = -1$. (Slope 2 is perpendicular to slope $-\frac{1}{2}$.) A horizontal line is perpendicular to a vertical one.

</div>

<div class="box example">

**Example 3.** Find the line through $(4, 1)$ perpendicular to $y = 2x + 1$.

**Solution.** The perpendicular slope is $-\frac{1}{2}$. $y - 1 = -\frac{1}{2}(x - 4)$, so **$y = -\frac{1}{2}x + 3$**.

</div>

<div class="box try">

**Try it**

1. In which quadrant is $(-3, 5)$? On which axis is $(0, -4)$?
2. Find the distance between $(1, -1)$ and $(7, 7)$, and their midpoint.
3. Find the slope of $3x - 4y = 8$ and its intercepts.
4. Write the line with slope $-2$ through $(-1, 5)$.
5. Find the line through $(2, -3)$ parallel to $y = \frac{1}{2}x + 4$.
6. Are the points $(0, 1)$, $(2, 5)$ and $(5, 11)$ on one line?
7. $M(3, 4)$ is the midpoint of $\overline{AB}$ with $A(1, -2)$. Find $B$.

</div>

<div class="answers">

**Answers.** 1. Quadrant II; the y-axis. 2. $\sqrt{36 + 64} = 10$; $(4, 3)$. 3. $y = \frac{3}{4}x - 2$: slope $\frac{3}{4}$, y-intercept −2, x-intercept $\frac{8}{3}$. 4. $y - 5 = -2(x + 1)$, so $y = -2x + 3$. 5. $y + 3 = \frac{1}{2}(x - 2)$, so $y = \frac{1}{2}x - 4$. 6. Slopes are $\frac{4}{2} = 2$ and $\frac{6}{3} = 2$: yes. 7. $B = (2 \cdot 3 - 1, 2 \cdot 4 - (-2)) = (5, 10)$.

</div>

## Systems of Linear Equations

A **system** is two or more equations that must be true at the same time. The solution of two linear equations is the point where their lines **cross**.

| The lines | Number of solutions | Slopes |
|---|---|---|
| cross once | exactly one | different |
| are parallel | none (inconsistent) | equal, different intercepts |
| are the same line | infinitely many (dependent) | equal, same intercept |

### Substitution

Solve one equation for one variable and substitute into the other.

<div class="box example">

**Example 1.** Solve $y = 2x - 1$ and $3x + y = 14$.

**Solution.** Substitute: $3x + (2x - 1) = 14$, so $5x = 15$ and $x = 3$. Then $y = 2(3) - 1 = 5$. **Solution $(3, 5)$**.

</div>

### Elimination

Add or subtract the equations so that one variable cancels, multiplying first if needed.

<div class="box example">

**Example 2.** Solve $3x + 2y = 16$ and $2x - 5y = -2$.

**Solution.** Multiply the first by 5 and the second by 2 so the $y$ terms cancel: $15x + 10y = 80$ and $4x - 10y = -4$. Add: $19x = 76$, so $x = 4$. Then $12 + 2y = 16$ gives $y = 2$. **Solution $(4, 2)$**. Check in the second: $8 - 10 = -2$. ✓

</div>

### Applications

<div class="box example">

**Example 3.** Adult tickets cost ₱150 and child tickets ₱90. A show sold 200 tickets for ₱24,600. How many of each?

**Solution.** $a + c = 200$ and $150a + 90c = 24{,}600$. Substitute $c = 200 - a$: $150a + 18{,}000 - 90a = 24{,}600$, so $60a = 6{,}600$ and $a = 110$. **110 adult and 90 child tickets.**

</div>

<div class="box example">

**Example 4.** The digits of a two-digit number add up to 9. Reversing the digits makes the number 27 larger. Find the number.

**Solution.** Let the tens digit be $t$ and the ones digit $u$, so the number is $10t + u$. Then $t + u = 9$ and $(10u + t) - (10t + u) = 27$, which simplifies to $u - t = 3$. Adding: $2u = 12$, so $u = 6$, $t = 3$. The number is **36** (and $63 - 36 = 27$ ✓).

</div>

### Three variables

Use elimination twice to get two equations in two variables, solve those, then substitute back.

<div class="box example">

**Example 5.** Solve $x + y + z = 6$, $x - y + z = 2$, $2x + y - z = 1$.

**Solution.** Subtract the second from the first: $2y = 4$, so $y = 2$. The first becomes $x + z = 4$; the third becomes $2x - z = -1$. Adding these: $3x = 3$, so $x = 1$ and $z = 3$. **Solution $(1, 2, 3)$**.

</div>

<div class="box try">

**Try it**

1. Solve $x + y = 10$ and $x - y = 4$.
2. Solve $2x + 3y = 7$ and $4x - y = 7$.
3. How many solutions does $y = 3x + 2$, $6x - 2y = 5$ have?
4. Five pencils and 3 notebooks cost ₱155; 2 pencils and 4 notebooks cost ₱160. Find the price of each.
5. The perimeter of a rectangle is 56 cm and its length is 4 cm more than its width. Find the dimensions (use two variables).
6. A two-digit number is 7 times the sum of its digits, and the tens digit is 3 more than the ones digit. Find the number.

</div>

<div class="answers">

**Answers.** 1. $(7, 3)$. 2. From the second, $y = 4x - 7$; then $2x + 12x - 21 = 7$, $x = 2$, $y = 1$: $(2, 1)$. 3. The second is $y = 3x - 2.5$: same slope, different intercept, so none. 4. $5p + 3n = 155$ and $2p + 4n = 160$. Multiply by 4 and by 3: $20p + 12n = 620$ and $6p + 12n = 480$. Subtract: $14p = 140$, so a pencil costs ₱10 and a notebook $(155 - 50) \div 3 = $ ₱35. 5. $2l + 2w = 56$, $l = w + 4$: $w = 12$, $l = 16$. 6. $10t + u = 7(t + u)$ gives $3t = 6u$, so $t = 2u$; with $t = u + 3$, $u = 3$, $t = 6$: the number is 63.

</div>
