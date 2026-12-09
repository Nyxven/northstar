# Algebra

<p class="part-intro">Algebra uses letters for numbers we do not know yet, so we can write rules and solve for the unknown. This part is the largest share of most entrance-test math sections.</p>

## Algebraic Expressions

### The vocabulary

| Word | Meaning | In $5x^2 - 3x + 7$ |
|---|---|---|
| Variable | a letter standing for a number | $x$ |
| Constant | a number that does not change | $7$ |
| Coefficient | the number multiplying a variable | 5 and −3 |
| Term | a part separated by + or − | $5x^2$, $-3x$, $7$ |
| Expression | numbers, variables and operations, with no equals sign | the whole thing |
| Equation | two expressions joined by "=" | $5x^2 - 3x + 7 = 0$ |

A variable written alone has coefficient 1: $x = 1x$, and $-y = -1y$. Writing letters side by side means multiplying: $3ab = 3 \times a \times b$.

### Like terms

**Like terms** have the same variables raised to the same powers: $3x$ and $-8x$ are alike; $4a^2b$ and $a^2b$ are alike; but $2x$ and $3x^2$ are not, and neither are $xy$ and $x$. You **combine** like terms by adding their coefficients, and you cannot combine unlike terms.

<div class="box example">

**Example 1.** Simplify $3(2x - 5) - 2(x - 4) + x$.

**Solution.** Distribute, watching the signs: $6x - 15 - 2x + 8 + x$. (The $-2$ multiplies both terms: $-2 \cdot x = -2x$ and $-2 \cdot (-4) = +8$.) Combine: $(6x - 2x + x) + (-15 + 8) = $ **$5x - 7$**.

</div>

<div class="box warn">

**A minus sign in front of parentheses changes every sign inside.** $10 - (3x - 4) = 10 - 3x + 4 = 14 - 3x$. Forgetting the second sign change is the most common algebra error.

</div>

### Evaluating expressions

Substitute each value in parentheses, then follow GEMDAS.

<div class="box example">

**Example 2.** Evaluate $3x^2 - 2xy + y$ when $x = -2$ and $y = 3$.

**Solution.** $3(-2)^2 - 2(-2)(3) + 3 = 3(4) + 12 + 3 = 12 + 12 + 3 = $ **27**.

</div>

### Translating words into algebra

| Words | Algebra |
|---|---|
| a number increased by 5; 5 more than a number | $x + 5$ |
| 3 less than twice a number | $2x - 3$ |
| twice the sum of a number and 4 | $2(x + 4)$ |
| the product of 4 and a number, decreased by 9 | $4x - 9$ |
| the quotient of a number and 6 | $\frac{x}{6}$ |
| the square of the sum of $a$ and $b$ | $(a + b)^2$ |
| the sum of the squares of $a$ and $b$ | $a^2 + b^2$ |
| a number exceeds another by 7 | larger $= $ smaller $+ 7$ |
| three consecutive integers | $n$, $n + 1$, $n + 2$ |
| three consecutive even (or odd) integers | $n$, $n + 2$, $n + 4$ |
| 15% of a number | $0.15x$ |
| "is", "equals", "gives", "results in" | $=$ |

<div class="box example">

**Example 3.** Write an equation: "Seven less than three times a number is 20 more than the number."

**Solution.** "Three times a number" is $3x$; "seven less than" that is $3x - 7$; "is" is $=$; "20 more than the number" is $x + 20$. So $3x - 7 = x + 20$. (Solving: $2x = 27$, $x = 13.5$.)

</div>

<div class="box try">

**Try it**

1. Simplify $4a - 3b + 2a + 7b - a$.
2. Simplify $5(x^2 - 2x) - (3x^2 + x - 4)$.
3. Evaluate $\frac{a^2 - b^2}{a - b}$ when $a = 7$, $b = -3$.
4. Translate: "the cube of a number, decreased by twice the number."
5. Translate: "the sum of three consecutive odd integers is 81" and find the integers.

</div>

<div class="answers">

**Answers.** 1. $5a + 4b$. 2. $2x^2 - 11x + 4$. 3. $\frac{49 - 9}{10} = 4$. 4. $x^3 - 2x$. 5. $n + (n + 2) + (n + 4) = 81$, so $3n + 6 = 81$, $n = 25$: the integers are 25, 27, 29.

</div>

## Laws of Exponents and Radicals

### The laws of exponents

<div class="box key">

For non-zero $a$ and $b$ and any integers $m$ and $n$:

| Law | Rule | Example |
|---|---|---|
| Product | $a^m \cdot a^n = a^{m+n}$ | $x^3 \cdot x^4 = x^7$ |
| Quotient | $\dfrac{a^m}{a^n} = a^{m-n}$ | $\dfrac{x^7}{x^3} = x^4$ |
| Power of a power | $(a^m)^n = a^{mn}$ | $(x^5)^3 = x^{15}$ |
| Power of a product | $(ab)^n = a^n b^n$ | $(3a^2)^3 = 27a^6$ |
| Power of a quotient | $\left(\dfrac{a}{b}\right)^n = \dfrac{a^n}{b^n}$ | $\left(\dfrac{2}{x}\right)^3 = \dfrac{8}{x^3}$ |
| Zero exponent | $a^0 = 1$ | $(5xy)^0 = 1$ |
| Negative exponent | $a^{-n} = \dfrac{1}{a^n}$ and $\dfrac{1}{a^{-n}} = a^n$ | $x^{-2} = \dfrac{1}{x^2}$ |
| Negative power of a fraction | $\left(\dfrac{a}{b}\right)^{-n} = \left(\dfrac{b}{a}\right)^n$ | $\left(\dfrac{2}{3}\right)^{-2} = \dfrac{9}{4}$ |
| Rational exponent | $a^{\frac{1}{n}} = \sqrt[n]{a}$ and $a^{\frac{m}{n}} = \left(\sqrt[n]{a}\right)^m = \sqrt[n]{a^m}$ | $8^{\frac{2}{3}} = (\sqrt[3]{8})^2 = 4$ |

</div>

<div class="box example">

**Example 1.** Simplify $(2x^3y^2)(5x^4y)$ and $\dfrac{4x^{-2}y^3}{2x^3y^{-1}}$, writing answers with positive exponents.

**Solution.** First: multiply coefficients and add exponents: $10x^{3+4}y^{2+1} = $ **$10x^7y^3$**. Second: $\frac{4}{2} = 2$; $x^{-2-3} = x^{-5}$; $y^{3-(-1)} = y^4$. So $2x^{-5}y^4 = $ **$\dfrac{2y^4}{x^5}$**.

</div>

<div class="box example">

**Example 2.** Evaluate $16^{-\frac{3}{4}}$ and $27^{\frac{2}{3}} + 25^{\frac{1}{2}}$.

**Solution.** $16^{-\frac{3}{4}} = \frac{1}{16^{3/4}} = \frac{1}{(\sqrt[4]{16})^3} = \frac{1}{2^3} = $ **$\frac{1}{8}$**. And $27^{\frac{2}{3}} = (\sqrt[3]{27})^2 = 9$, $25^{\frac{1}{2}} = 5$, so the sum is **14**. Take the root first to keep numbers small.

</div>

<div class="box warn">

- $(a + b)^2 \ne a^2 + b^2$. Exponents do not distribute over addition: $(3 + 4)^2 = 49$, but $3^2 + 4^2 = 25$.
- $a^m \cdot b^n$ cannot be combined when the bases differ: $2^3 \cdot 3^2 = 8 \cdot 9 = 72$, not $6^5$.
- $-x^2$ and $(-x)^2$ differ: if $x = 3$, they are $-9$ and $9$.
- $2x^{-1} = \frac{2}{x}$, but $(2x)^{-1} = \frac{1}{2x}$.

</div>

### Radicals

In $\sqrt[n]{a}$, $n$ is the **index** and $a$ is the **radicand**. With no index written, it is a square root ($n = 2$).

<div class="box key">

- **Product rule:** $\sqrt[n]{a} \cdot \sqrt[n]{b} = \sqrt[n]{ab}$. **Quotient rule:** $\dfrac{\sqrt[n]{a}}{\sqrt[n]{b}} = \sqrt[n]{\dfrac{a}{b}}$.
- **Root of a root:** $\sqrt[m]{\sqrt[n]{a}} = \sqrt[mn]{a}$.
- **Even index:** $\sqrt{a^2} = |a|$ (the result can never be negative). **Odd index:** $\sqrt[3]{a^3} = a$.
- **Simplest form:** no perfect-square factor under a square root, no radical in a denominator, no fraction under a radical.

</div>

**Simplifying.** Pull out the largest perfect square factor: $\sqrt{72} = \sqrt{36 \cdot 2} = 6\sqrt{2}$; $\sqrt{50x^3} = \sqrt{25x^2 \cdot 2x} = 5x\sqrt{2x}$ (for $x \ge 0$); $\sqrt[3]{54} = \sqrt[3]{27 \cdot 2} = 3\sqrt[3]{2}$.

**Adding and subtracting.** Only **like radicals** (same index and radicand) combine, like like terms: $\sqrt{50} + \sqrt{18} = 5\sqrt{2} + 3\sqrt{2} = 8\sqrt{2}$. But $\sqrt{2} + \sqrt{3}$ cannot be simplified.

**Multiplying.** $\sqrt{12} \cdot \sqrt{3} = \sqrt{36} = 6$; $(2 + \sqrt{3})(2 - \sqrt{3}) = 4 - 3 = 1$; $(\sqrt{5} + 1)^2 = 5 + 2\sqrt{5} + 1 = 6 + 2\sqrt{5}$.

**Rationalizing the denominator.** Multiply the top and bottom by what removes the radical below.

<div class="box example">

**Example 3.** Rationalize $\dfrac{6}{\sqrt{3}}$ and $\dfrac{4}{3 - \sqrt{5}}$.

**Solution.** $\frac{6}{\sqrt{3}} \cdot \frac{\sqrt{3}}{\sqrt{3}} = \frac{6\sqrt{3}}{3} = $ **$2\sqrt{3}$**. For a binomial, multiply by its **conjugate**: $\frac{4}{3 - \sqrt{5}} \cdot \frac{3 + \sqrt{5}}{3 + \sqrt{5}} = \frac{4(3 + \sqrt{5})}{9 - 5} = $ **$3 + \sqrt{5}$**.

</div>

<div class="box warn">

$\sqrt{a + b} \ne \sqrt{a} + \sqrt{b}$. For example, $\sqrt{9 + 16} = \sqrt{25} = 5$, not $3 + 4 = 7$.

</div>

<div class="box try">

**Try it**

1. Simplify $(-3a^2b)^3$ and $\dfrac{12m^5n^2}{18m^2n^6}$.
2. Simplify $\left(\dfrac{x^{-3}y^2}{x^2y^{-4}}\right)^{-1}$.
3. Evaluate $32^{\frac{3}{5}}$, $\left(\frac{4}{9}\right)^{-\frac{1}{2}}$ and $(-8)^{\frac{2}{3}}$.
4. Simplify $\sqrt{98} - \sqrt{32} + \sqrt{8}$.
5. Simplify $\sqrt{6}(\sqrt{3} + \sqrt{2})$ and $(3\sqrt{2} - 1)^2$.
6. Rationalize $\dfrac{10}{\sqrt{5}}$ and $\dfrac{2}{\sqrt{7} + \sqrt{5}}$.

</div>

<div class="answers">

**Answers.** 1. $-27a^6b^3$; $\frac{2m^3}{3n^4}$. 2. The inside is $x^{-5}y^6$; its reciprocal is $x^5y^{-6} = \frac{x^5}{y^6}$. 3. $(\sqrt[5]{32})^3 = 8$; $\frac{3}{2}$; $(\sqrt[3]{-8})^2 = 4$. 4. $7\sqrt{2} - 4\sqrt{2} + 2\sqrt{2} = 5\sqrt{2}$. 5. $\sqrt{18} + \sqrt{12} = 3\sqrt{2} + 2\sqrt{3}$; $18 - 6\sqrt{2} + 1 = 19 - 6\sqrt{2}$. 6. $2\sqrt{5}$; $\frac{2(\sqrt{7} - \sqrt{5})}{7 - 5} = \sqrt{7} - \sqrt{5}$.

</div>

## Polynomials

### Names and degree

A **polynomial** is a sum of terms of the form $ax^n$, where $n$ is a whole number. Terms with variables in a denominator ($\frac{1}{x}$) or under a root ($\sqrt{x}$) are not allowed.

- By number of terms: **monomial** (1), **binomial** (2), **trinomial** (3).
- The **degree** of a term is the sum of its exponents ($5x^2y^3$ has degree 5). The degree of a polynomial is its highest term degree. Degrees 1, 2, 3 are called **linear**, **quadratic**, **cubic**.
- **Standard form** lists terms from highest to lowest degree. The coefficient of the first term is the **leading coefficient**: in $4x^3 - x + 9$ it is 4, and the constant term is 9.

### Adding, subtracting and multiplying

<div class="box example">

**Example 1.** Subtract $(3x^2 - 5x + 2) - (x^2 + 4x - 7)$.

**Solution.** Change every sign in the second polynomial and add: $3x^2 - 5x + 2 - x^2 - 4x + 7 = $ **$2x^2 - 9x + 9$**.

</div>

To multiply, multiply **every term** of one by **every term** of the other, then combine like terms. For two binomials, **FOIL** (First, Outer, Inner, Last) keeps track:

<div class="box example">

**Example 2.** Multiply $(2x + 3)(x - 5)$ and $(x + 2)(x^2 - 3x + 4)$.

**Solution.** FOIL: $2x \cdot x + 2x(-5) + 3x + 3(-5) = 2x^2 - 10x + 3x - 15 = $ **$2x^2 - 7x - 15$**.

Second: $x(x^2 - 3x + 4) + 2(x^2 - 3x + 4) = x^3 - 3x^2 + 4x + 2x^2 - 6x + 8 = $ **$x^3 - x^2 - 2x + 8$**.

</div>

### Special products

<div class="box key">

| Name | Pattern |
|---|---|
| Square of a sum | $(a + b)^2 = a^2 + 2ab + b^2$ |
| Square of a difference | $(a - b)^2 = a^2 - 2ab + b^2$ |
| Sum times difference | $(a + b)(a - b) = a^2 - b^2$ |
| Cube of a sum | $(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$ |
| Cube of a difference | $(a - b)^3 = a^3 - 3a^2b + 3ab^2 - b^3$ |
| Square of a trinomial | $(a + b + c)^2 = a^2 + b^2 + c^2 + 2ab + 2ac + 2bc$ |
| Sum and difference of cubes | $(a + b)(a^2 - ab + b^2) = a^3 + b^3$ and $(a - b)(a^2 + ab + b^2) = a^3 - b^3$ |

</div>

Examples: $(3x - 4)^2 = 9x^2 - 24x + 16$; $(x + 5)(x - 5) = x^2 - 25$; $(x + 2)^3 = x^3 + 6x^2 + 12x + 8$.

<div class="box tip">

**Mental arithmetic with special products.** $51^2 = (50 + 1)^2 = 2{,}500 + 100 + 1 = 2{,}601$. $49 \times 51 = (50 - 1)(50 + 1) = 2{,}500 - 1 = 2{,}499$. $98^2 = (100 - 2)^2 = 10{,}000 - 400 + 4 = 9{,}604$.

</div>

### Dividing polynomials

**By a monomial:** divide each term. $\frac{6x^3 - 9x^2 + 3x}{3x} = 2x^2 - 3x + 1$.

**By a binomial $x - c$: synthetic division.** Write the coefficients (put 0 for any missing power) and use $c$ (note the sign: for $x + 2$, $c = -2$). Bring down the first coefficient; multiply by $c$, add to the next coefficient; repeat. The last number is the remainder.

<div class="box example">

**Example 3.** Divide $x^3 - 4x^2 + x + 6$ by $x - 2$.

**Solution.** Coefficients 1, −4, 1, 6 and $c = 2$:
- Bring down 1. $1 \times 2 = 2$; $-4 + 2 = -2$.
- $-2 \times 2 = -4$; $1 + (-4) = -3$.
- $-3 \times 2 = -6$; $6 + (-6) = 0$.

Quotient $x^2 - 2x - 3$, remainder 0. Since $x^2 - 2x - 3 = (x - 3)(x + 1)$, we get $x^3 - 4x^2 + x + 6 = (x - 2)(x - 3)(x + 1)$.

</div>

<div class="box key">

**Remainder theorem:** when $P(x)$ is divided by $x - c$, the remainder is $P(c)$.

**Factor theorem:** $x - c$ is a factor of $P(x)$ exactly when $P(c) = 0$.

</div>

<div class="box example">

**Example 4.** Find the remainder when $2x^3 + 3x^2 - 5x + 6$ is divided by $x + 2$. Then find $k$ if $x - 1$ is a factor of $x^3 + kx^2 - 4x + 2$.

**Solution.** Remainder $= P(-2) = 2(-8) + 3(4) - 5(-2) + 6 = -16 + 12 + 10 + 6 = $ **12**. For the second, $P(1) = 1 + k - 4 + 2 = 0$, so **$k = 1$**.

</div>

<div class="box try">

**Try it**

1. Give the degree and leading coefficient of $7 - 2x^4 + x^5 - 3x$.
2. Multiply $(4x - 3)(2x + 5)$ and $(a - 2b)^2$.
3. Expand $(2x - 1)^3$.
4. Compute $103^2$ and $97 \times 103$ mentally.
5. Divide $2x^3 - 7x^2 + 9$ by $x - 3$ using synthetic division.
6. Is $x + 3$ a factor of $x^3 + 27$? Use the factor theorem.

</div>

<div class="answers">

**Answers.** 1. Degree 5, leading coefficient 1. 2. $8x^2 + 14x - 15$; $a^2 - 4ab + 4b^2$. 3. $8x^3 - 12x^2 + 6x - 1$. 4. $10{,}609$; $10{,}000 - 9 = 9{,}991$. 5. Coefficients 2, −7, 0, 9 with $c = 3$: quotient $2x^2 - x - 3$, remainder 0. 6. $P(-3) = -27 + 27 = 0$, so yes.

</div>

## Factoring

Factoring undoes multiplication: it writes a polynomial as a product. You will factor to simplify fractions and to solve equations.

<div class="box key">

**Factoring checklist**
1. Take out the **greatest common factor** first.
2. Count the terms:
   - **Two terms:** difference of squares, sum of cubes, difference of cubes.
   - **Three terms:** perfect square trinomial, or find two numbers (the $ac$ method).
   - **Four terms:** grouping.
3. Check each factor to see if it factors again.
4. Multiply back to check.

</div>

### Greatest common factor and grouping

$6x^3 - 9x^2 = 3x^2(2x - 3)$. $\;\;12a^2b + 18ab^2 = 6ab(2a + 3b)$.

Grouping (four terms): $x^3 + 2x^2 - 3x - 6 = x^2(x + 2) - 3(x + 2) = (x + 2)(x^2 - 3)$.

### Trinomials $x^2 + bx + c$

Find two numbers that **multiply to $c$** and **add to $b$**.

- $x^2 + 7x + 12$: $3 \times 4 = 12$, $3 + 4 = 7$, so $(x + 3)(x + 4)$.
- $x^2 - x - 20$: $-5 \times 4 = -20$, $-5 + 4 = -1$, so $(x - 5)(x + 4)$.
- $x^2 - 10x + 21$: $-3 \times -7 = 21$, $-3 + (-7) = -10$, so $(x - 3)(x - 7)$.

<div class="box tip">

**Sign clues.** If $c$ is positive, both numbers have the sign of $b$. If $c$ is negative, the numbers have opposite signs, and the bigger one takes the sign of $b$.

</div>

### Trinomials $ax^2 + bx + c$ (the $ac$ method)

<div class="box example">

**Example 1.** Factor $6x^2 + 11x - 10$.

**Solution.** $ac = 6 \times (-10) = -60$. Find two numbers with product −60 and sum 11: 15 and −4. Split the middle term and group:
$$6x^2 + 15x - 4x - 10 = 3x(2x + 5) - 2(2x + 5) = (2x + 5)(3x - 2)$$
Check: $(2x + 5)(3x - 2) = 6x^2 - 4x + 15x - 10 = 6x^2 + 11x - 10$. ✓

</div>

### Special patterns

<div class="box key">

| Pattern | Factored form | Example |
|---|---|---|
| Difference of squares | $a^2 - b^2 = (a + b)(a - b)$ | $9x^2 - 49 = (3x + 7)(3x - 7)$ |
| Perfect square trinomial | $a^2 \pm 2ab + b^2 = (a \pm b)^2$ | $4x^2 + 12x + 9 = (2x + 3)^2$ |
| Sum of cubes | $a^3 + b^3 = (a + b)(a^2 - ab + b^2)$ | $x^3 + 27 = (x + 3)(x^2 - 3x + 9)$ |
| Difference of cubes | $a^3 - b^3 = (a - b)(a^2 + ab + b^2)$ | $8a^3 - 1 = (2a - 1)(4a^2 + 2a + 1)$ |
| Sum of squares | $a^2 + b^2$ does **not** factor over the real numbers | $x^2 + 9$ is prime |

</div>

<div class="box tip">

**Cubes memory aid: SOAP** for the signs in the cube formulas: **S**ame sign as the original, **O**pposite sign, **A**lways **P**ositive. $a^3 - b^3 = (a - b)(a^2 + ab + b^2)$: same (−), opposite (+), always positive (+).

</div>

<div class="box example">

**Example 2.** Factor completely: $2x^4 - 32$.

**Solution.** GCF: $2(x^4 - 16)$. Difference of squares: $2(x^2 + 4)(x^2 - 4)$. Again: $2(x^2 + 4)(x + 2)(x - 2)$. The factor $x^2 + 4$ is a sum of squares and stops there.

</div>

<div class="box try">

**Try it** (factor completely)

1. $15x^2y - 25xy^2$
2. $x^2 + 3x - 28$ and $x^2 - 13x + 36$
3. $3x^2 - 10x - 8$
4. $25a^2 - 16b^2$ and $x^2 - 14x + 49$
5. $27x^3 + 8$
6. $ax + ay - 3x - 3y$
7. $3x^3 - 12x$
8. $x^4 - 5x^2 + 4$

</div>

<div class="answers">

**Answers.** 1. $5xy(3x - 5y)$. 2. $(x + 7)(x - 4)$; $(x - 4)(x - 9)$. 3. $ac = -24$; $-12$ and $2$: $(3x + 2)(x - 4)$. 4. $(5a + 4b)(5a - 4b)$; $(x - 7)^2$. 5. $(3x + 2)(9x^2 - 6x + 4)$. 6. $(x + y)(a - 3)$. 7. $3x(x + 2)(x - 2)$. 8. $(x^2 - 1)(x^2 - 4) = (x + 1)(x - 1)(x + 2)(x - 2)$.

</div>

## Rational Expressions

A **rational expression** is a fraction of polynomials, such as $\frac{x + 1}{x^2 - 4}$. It is **undefined** wherever its denominator is zero; here $x \ne 2$ and $x \ne -2$. These are its **restrictions**.

### Simplifying

Factor the numerator and denominator completely, then cancel **common factors** (never terms).

<div class="box example">

**Example 1.** Simplify $\dfrac{x^2 - 9}{x^2 + 5x + 6}$.

**Solution.** $\dfrac{(x - 3)(x + 3)}{(x + 2)(x + 3)} = $ **$\dfrac{x - 3}{x + 2}$**, for $x \ne -2, -3$.

</div>

<div class="box warn">

**Cancel factors, not terms.** In $\frac{x + 6}{6}$, the 6 is a term of the numerator, not a factor, so nothing cancels; the answer is not $x$. Also $\frac{2 - x}{x - 2} = -1$, because $2 - x = -(x - 2)$.

</div>

### Multiplying and dividing

$\dfrac{a}{b} \cdot \dfrac{c}{d} = \dfrac{ac}{bd}$ and $\dfrac{a}{b} \div \dfrac{c}{d} = \dfrac{a}{b} \cdot \dfrac{d}{c}$, exactly as with number fractions. Factor everything first and cancel before multiplying.

<div class="box example">

**Example 2.** Simplify $\dfrac{x^2 - 4}{x^2 + x} \cdot \dfrac{x}{x - 2}$.

**Solution.** $\dfrac{(x + 2)(x - 2)}{x(x + 1)} \cdot \dfrac{x}{x - 2} = $ **$\dfrac{x + 2}{x + 1}$**.

</div>

### Adding and subtracting

Find the **least common denominator**: the product of every factor that appears in any denominator, each to its highest power.

<div class="box example">

**Example 3.** Simplify $\dfrac{3}{x} + \dfrac{2}{x + 1}$ and $\dfrac{1}{x - 2} - \dfrac{4}{x^2 - 4}$.

**Solution.** First: LCD $x(x + 1)$. $\dfrac{3(x + 1) + 2x}{x(x + 1)} = $ **$\dfrac{5x + 3}{x(x + 1)}$**.

Second: $x^2 - 4 = (x - 2)(x + 2)$ is the LCD. $\dfrac{(x + 2) - 4}{(x - 2)(x + 2)} = \dfrac{x - 2}{(x - 2)(x + 2)} = $ **$\dfrac{1}{x + 2}$**.

</div>

### Complex fractions

<div class="box example">

**Example 4.** Simplify $\dfrac{1 + \frac{1}{x}}{1 - \frac{1}{x^2}}$.

**Solution.** Multiply the top and bottom by $x^2$ (the LCD of the small fractions): $\dfrac{x^2 + x}{x^2 - 1} = \dfrac{x(x + 1)}{(x + 1)(x - 1)} = $ **$\dfrac{x}{x - 1}$**.

</div>

<div class="box try">

**Try it**

1. State the restrictions and simplify $\dfrac{2x^2 - 8}{x^2 - 4x + 4}$.
2. $\dfrac{x^2 - 25}{3x + 15} \div \dfrac{x - 5}{6}$
3. $\dfrac{5}{2x} - \dfrac{1}{3x}$
4. $\dfrac{x}{x - 3} + \dfrac{3}{3 - x}$
5. $\dfrac{2}{x^2 - 1} + \dfrac{1}{x + 1}$
6. $\dfrac{\frac{1}{a} - \frac{1}{b}}{\frac{1}{a} + \frac{1}{b}}$

</div>

<div class="answers">

**Answers.** 1. $x \ne 2$; $\frac{2(x + 2)(x - 2)}{(x - 2)^2} = \frac{2(x + 2)}{x - 2}$. 2. $\frac{(x + 5)(x - 5)}{3(x + 5)} \cdot \frac{6}{x - 5} = 2$. 3. $\frac{15 - 2}{6x} = \frac{13}{6x}$. 4. $\frac{x - 3}{x - 3} = 1$ (for $x \ne 3$). 5. $\frac{2 + (x - 1)}{(x + 1)(x - 1)} = \frac{1}{x - 1}$. 6. Multiply by $ab$: $\frac{b - a}{b + a}$.

</div>
