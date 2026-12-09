## Factors, Multiples and Primes

### Factors and multiples

A **factor** of a number divides it exactly, with no remainder. The factors of 12 are 1, 2, 3, 4, 6 and 12. A **multiple** of a number is that number times a whole number. The multiples of 12 are 12, 24, 36, 48, … and go on forever.

To list all factors, find them **in pairs**, starting from 1 and stopping when the pairs meet. For 36: $1 \times 36$, $2 \times 18$, $3 \times 12$, $4 \times 9$, $6 \times 6$. So the factors of 36 are 1, 2, 3, 4, 6, 9, 12, 18, 36.

### Prime and composite numbers

A **prime number** has exactly two factors: 1 and itself. A **composite number** has more than two. The number **1 is neither** prime nor composite, and **2 is the only even prime**.

<div class="box key">

**The 25 primes below 100:** 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97.

**Is a number prime?** Try dividing it by the primes up to its square root. If none divides it, it is prime. For 113: $\sqrt{113} \approx 10.6$, and 2, 3, 5, 7 do not divide it, so 113 is prime.

</div>

### Divisibility rules

| A number is divisible by | if |
|---|---|
| 2 | its last digit is even (0, 2, 4, 6, 8) |
| 3 | the sum of its digits is divisible by 3 |
| 4 | its last two digits form a number divisible by 4 |
| 5 | its last digit is 0 or 5 |
| 6 | it is divisible by both 2 and 3 |
| 8 | its last three digits form a number divisible by 8 |
| 9 | the sum of its digits is divisible by 9 |
| 10 | its last digit is 0 |
| 11 | the alternating sum of its digits (add, subtract, add, …) is divisible by 11, including 0 |
| 12 | it is divisible by both 3 and 4 |
| 7 | double the last digit and subtract it from the rest; repeat; the result is divisible by 7 |

<div class="box example">

**Example 1.** Test 7,128 for divisibility by 3, 4, 8, 9 and 11.

**Solution.** Digit sum: $7 + 1 + 2 + 8 = 18$, divisible by 3 and by 9. ✓ Last two digits 28: divisible by 4. ✓ Last three digits 128: $128 \div 8 = 16$. ✓ Alternating sum: $7 - 1 + 2 - 8 = 0$, divisible by 11. ✓ Indeed $7{,}128 = 11 \times 648$.

</div>

### Prime factorization

Every whole number above 1 can be written as a product of primes in exactly one way (apart from order). Use a **factor tree** or keep dividing by the smallest prime that works.

<div class="box example">

**Example 2.** Find the prime factorization of 360.

**Solution.** $360 \div 2 = 180$, $180 \div 2 = 90$, $90 \div 2 = 45$, $45 \div 3 = 15$, $15 \div 3 = 5$, and 5 is prime. So
$$360 = 2 \times 2 \times 2 \times 3 \times 3 \times 5 = 2^3 \times 3^2 \times 5$$

</div>

<div class="box tip">

**Counting factors.** Add 1 to each exponent in the prime factorization and multiply. $360 = 2^3 \times 3^2 \times 5^1$ has $(3+1)(2+1)(1+1) = 24$ factors.

</div>

### Greatest common factor (GCF) and least common multiple (LCM)

The **GCF** (also called GCD) of two numbers is the largest number that divides both. The **LCM** is the smallest number that both divide into.

<div class="box key">

**Using prime factorizations**
- **GCF:** multiply the primes the numbers **share**, each to its **lowest** power.
- **LCM:** multiply **every** prime that appears, each to its **highest** power.
- For two numbers, $\text{GCF} \times \text{LCM} = $ the product of the numbers.

</div>

<div class="box example">

**Example 3.** Find the GCF and LCM of 48 and 180.

**Solution.** $48 = 2^4 \times 3$ and $180 = 2^2 \times 3^2 \times 5$.
- GCF: shared primes 2 and 3, lowest powers: $2^2 \times 3 = 12$.
- LCM: all primes, highest powers: $2^4 \times 3^2 \times 5 = 16 \times 9 \times 5 = 720$.

Check: $12 \times 720 = 8{,}640 = 48 \times 180$. ✓

</div>

<div class="box tip">

**Which one does a word problem want?**
- **GCF** when you split things into the **largest equal groups** or cut pieces of the **greatest equal length**.
- **LCM** when events **repeat** and you want the next time they happen **together**.

</div>

<div class="box example">

**Example 4.** Jeepneys to Cubao leave every 12 minutes and jeepneys to Quiapo every 18 minutes. Both left at 6:00 a.m. When do they next leave together?

**Solution.** LCM of 12 and 18: $12 = 2^2 \times 3$, $18 = 2 \times 3^2$, LCM $= 2^2 \times 3^2 = 36$. They leave together again at **6:36 a.m.**

</div>

<div class="box try">

**Try it**

1. List all the factors of 84.
2. Is 221 prime? (Hint: try 13.)
3. Find the prime factorization of 1,260 and the number of its factors.
4. Find the GCF and LCM of 84 and 126.
5. A teacher has 72 pencils and 96 erasers to pack into identical kits with nothing left over. What is the greatest number of kits, and what goes in each?
6. Which of these are divisible by 6: 4,314; 5,232; 7,014; 8,103?

</div>

<div class="answers">

**Answers.** 1. 1, 2, 3, 4, 6, 7, 12, 14, 21, 28, 42, 84. 2. No: $221 = 13 \times 17$. 3. $1{,}260 = 2^2 \times 3^2 \times 5 \times 7$; $(3)(3)(2)(2) = 36$ factors. 4. $84 = 2^2 \cdot 3 \cdot 7$, $126 = 2 \cdot 3^2 \cdot 7$; GCF $= 2 \cdot 3 \cdot 7 = 42$, LCM $= 2^2 \cdot 3^2 \cdot 7 = 252$. 5. GCF(72, 96) $= 24$ kits, each with 3 pencils and 4 erasers. 6. 4,314 (sum 12), 5,232 (sum 12) and 7,014 (sum 12) are even with digit sums divisible by 3, so all three are; 8,103 is odd, so it is not.

</div>

## Integers and Signed Numbers

### The number line

**Integers** are the whole numbers and their negatives: …, −3, −2, −1, 0, 1, 2, 3, …. On a number line, numbers increase to the right. So $-2 > -7$, because −2 is to the right of −7. Negative numbers describe things below a starting point: temperatures below zero, debts, depths below sea level, floors below ground.

<div class="fig">
<svg viewBox="0 0 520 60" width="470"><line x1="20" y1="28" x2="500" y2="28" stroke="#1b2233" stroke-width="1.6"/><path d="M500 28l-9-5v10z M20 28l9-5v10z" fill="#1b2233"/><g font-family="Cambria, Georgia, serif" font-size="13" text-anchor="middle" fill="#1b2233"><line x1="60" y1="22" x2="60" y2="34" stroke="#1b2233"/><text x="60" y="52">−5</text><line x1="140" y1="22" x2="140" y2="34" stroke="#1b2233"/><text x="140" y="52">−3</text><line x1="100" y1="22" x2="100" y2="34" stroke="#1b2233"/><text x="100" y="52">−4</text><line x1="180" y1="22" x2="180" y2="34" stroke="#1b2233"/><text x="180" y="52">−2</text><line x1="220" y1="22" x2="220" y2="34" stroke="#1b2233"/><text x="220" y="52">−1</text><line x1="260" y1="20" x2="260" y2="36" stroke="#1b2233" stroke-width="2"/><text x="260" y="52" font-weight="bold">0</text><line x1="300" y1="22" x2="300" y2="34" stroke="#1b2233"/><text x="300" y="52">1</text><line x1="340" y1="22" x2="340" y2="34" stroke="#1b2233"/><text x="340" y="52">2</text><line x1="380" y1="22" x2="380" y2="34" stroke="#1b2233"/><text x="380" y="52">3</text><line x1="420" y1="22" x2="420" y2="34" stroke="#1b2233"/><text x="420" y="52">4</text><line x1="460" y1="22" x2="460" y2="34" stroke="#1b2233"/><text x="460" y="52">5</text></g><text x="120" y="14" font-family="Segoe UI, Arial" font-size="11" fill="#b42335" text-anchor="middle">negative</text><text x="400" y="14" font-family="Segoe UI, Arial" font-size="11" fill="#16805a" text-anchor="middle">positive</text></svg>
</div>

The **opposite** of a number is the same distance from 0 on the other side: the opposite of 6 is −6, and the opposite of −6 is 6. The **absolute value** $|x|$ is the distance from 0, so it is never negative: $|-7| = 7$, $|7| = 7$, $|0| = 0$.

### The four operations with signs

<div class="box key">

**Adding**
- **Same signs:** add the absolute values and keep the sign. $-8 + (-5) = -13$.
- **Different signs:** subtract the smaller absolute value from the larger, and take the sign of the one with the larger absolute value. $-8 + 5 = -3$; $8 + (-5) = 3$.

**Subtracting:** change it to adding the opposite. $a - b = a + (-b)$.
- $5 - (-3) = 5 + 3 = 8$
- $-4 - 6 = -4 + (-6) = -10$
- $-4 - (-6) = -4 + 6 = 2$

**Multiplying and dividing:** same signs give a positive answer, different signs give a negative answer.
- $(-6)(-4) = 24$, $\;(-6)(4) = -24$, $\;-24 \div (-6) = 4$, $\;24 \div (-6) = -4$.
- With many factors, **count the negatives**: an even count gives a positive product, an odd count a negative one.

</div>

<div class="box tip">

**Think money.** A positive number is money you have; a negative number is debt. $-8 + 5$: you owe 8 and receive 5, so you still owe 3. $5 - (-3)$: taking away a debt of 3 leaves you 3 richer.

</div>

<div class="box example">

**Example 1.** Evaluate $-12 + 7 - (-9) - 15$.

**Solution.** Rewrite subtraction as adding opposites: $-12 + 7 + 9 + (-15)$. Add the positives: $7 + 9 = 16$. Add the negatives: $-12 + (-15) = -27$. Combine: $16 + (-27) = $ **−11**.

</div>

<div class="box example">

**Example 2.** Evaluate $\dfrac{(-3)(-4)(-5)}{-6}$ and $(-2)^5$.

**Solution.** Top: three negatives give a negative, $-60$. Then $-60 \div (-6) = $ **10**. For $(-2)^5$: five negative factors, an odd count, so $-32$.

</div>

<div class="box warn">

**Powers of negatives.** $(-2)^4 = 16$ (even power, positive) but $-2^4 = -16$ (the minus sign is outside). $(-1)^{\text{even}} = 1$ and $(-1)^{\text{odd}} = -1$.

</div>

<div class="box try">

**Try it**

1. $-15 + 9$, $\;-15 - 9$, $\;-15 - (-9)$, $\;15 - (-9)$
2. $(-7)(3)(-2)(-1)$
3. $-48 \div 6 \times (-2)$
4. On a mountain peak the temperature was 4°C at noon and dropped 11 degrees by midnight. What was the midnight temperature?
5. $|-12| - |5 - 9| + (-3)^2$
6. A diver at −35 m rises 12 m, then dives 20 m. Where is she now?

</div>

<div class="answers">

**Answers.** 1. −6, −24, −6, 24. 2. Three negatives: $-42$. 3. $-8 \times (-2) = 16$. 4. $4 - 11 = -7$°C. 5. $12 - 4 + 9 = 17$. 6. $-35 + 12 - 20 = -43$ m.

</div>

## Fractions I: Meaning and Simplifying

### What a fraction means

A **fraction** $\frac{a}{b}$ means $a$ parts out of $b$ equal parts. The top number is the **numerator** (how many parts you have); the bottom number is the **denominator** (how many equal parts make a whole). A fraction is also a division: $\frac{3}{4} = 3 \div 4$.

<div class="fig">
<svg viewBox="0 0 360 70" width="330"><g stroke="#1b2233" stroke-width="1.5"><rect x="10" y="10" width="80" height="40" fill="#2f5fd0" fill-opacity="0.75"/><rect x="90" y="10" width="80" height="40" fill="#2f5fd0" fill-opacity="0.75"/><rect x="170" y="10" width="80" height="40" fill="#2f5fd0" fill-opacity="0.75"/><rect x="250" y="10" width="80" height="40" fill="#fff"/></g><text x="170" y="66" font-family="Segoe UI, Arial" font-size="11" fill="#56617a" text-anchor="middle">3 of 4 equal parts shaded: 3/4</text></svg>
</div>

| Kind | Meaning | Examples |
|---|---|---|
| Proper fraction | numerator smaller than denominator, less than 1 | $\frac{2}{5}$, $\frac{7}{8}$ |
| Improper fraction | numerator equal to or bigger than denominator, at least 1 | $\frac{9}{4}$, $\frac{5}{5}$ |
| Mixed number | a whole number and a proper fraction | $2\frac{1}{4}$ |

### Mixed numbers and improper fractions

<div class="box key">

**Mixed to improper:** multiply the whole number by the denominator, add the numerator, keep the denominator.
$3\frac{2}{5} = \frac{3 \times 5 + 2}{5} = \frac{17}{5}$

**Improper to mixed:** divide; the quotient is the whole number and the remainder is the new numerator.
$\frac{23}{4}$: $23 \div 4 = 5$ remainder 3, so $\frac{23}{4} = 5\frac{3}{4}$.

</div>

### Equivalent fractions and lowest terms

Multiplying or dividing the numerator and denominator by the **same** non-zero number gives an **equivalent** fraction: $\frac{2}{3} = \frac{4}{6} = \frac{10}{15}$. A fraction is in **lowest terms** (simplest form) when the numerator and denominator share no factor except 1. To simplify, divide both by their GCF.

<div class="box example">

**Example 1.** Simplify $\frac{84}{126}$.

**Solution.** GCF(84, 126) = 42 (from the previous chapter). $\frac{84 \div 42}{126 \div 42} = $ **$\frac{2}{3}$**. If you do not see the GCF, divide in steps: by 2 gives $\frac{42}{63}$, then by 21 gives $\frac{2}{3}$.

</div>

### Comparing fractions

- **Same denominator:** the bigger numerator is bigger. $\frac{5}{9} > \frac{4}{9}$.
- **Same numerator:** the smaller denominator is bigger (bigger pieces). $\frac{3}{5} > \frac{3}{8}$.
- **Otherwise, cross-multiply:** for $\frac{a}{b}$ and $\frac{c}{d}$, compare $ad$ with $bc$.

<div class="box example">

**Example 2.** Which is larger, $\frac{5}{8}$ or $\frac{7}{11}$?

**Solution.** $5 \times 11 = 55$ and $8 \times 7 = 56$. Since $55 < 56$, $\frac{5}{8} < \frac{7}{11}$, so **$\frac{7}{11}$** is larger.

</div>

<div class="box tip">

**Benchmarks.** Compare with $\frac{1}{2}$ first: $\frac{4}{9} < \frac{1}{2} < \frac{5}{9}$, because half of 9 is 4.5. A fraction just below 1, like $\frac{99}{100}$, is bigger than one further below, like $\frac{9}{10}$.

</div>

<div class="box try">

**Try it**

1. Convert $4\frac{5}{7}$ to an improper fraction and $\frac{47}{6}$ to a mixed number.
2. Simplify $\frac{45}{75}$ and $\frac{96}{144}$.
3. Fill in: $\frac{3}{8} = \frac{?}{56}$.
4. Arrange from least to greatest: $\frac{2}{3}$, $\frac{5}{8}$, $\frac{7}{12}$.
5. What fraction of an hour is 45 minutes? Of a day is 8 hours?

</div>

<div class="answers">

**Answers.** 1. $\frac{33}{7}$; $7\frac{5}{6}$. 2. $\frac{3}{5}$; $\frac{2}{3}$. 3. 21. 4. Use denominator 24: $\frac{16}{24}$, $\frac{15}{24}$, $\frac{14}{24}$, so $\frac{7}{12} < \frac{5}{8} < \frac{2}{3}$. 5. $\frac{45}{60} = \frac{3}{4}$; $\frac{8}{24} = \frac{1}{3}$.

</div>

## Fractions II: Operations

### Adding and subtracting

With the **same denominator**, add or subtract the numerators and keep the denominator: $\frac{3}{10} + \frac{4}{10} = \frac{7}{10}$. With **different denominators**, rewrite both over the **least common denominator** (the LCM of the denominators) first.

<div class="box example">

**Example 1.** Add $\frac{2}{3} + \frac{3}{4}$.

**Solution.** The LCD of 3 and 4 is 12. $\frac{2}{3} = \frac{8}{12}$ and $\frac{3}{4} = \frac{9}{12}$. So $\frac{8}{12} + \frac{9}{12} = \frac{17}{12} = $ **$1\frac{5}{12}$**.

</div>

<div class="box example">

**Example 2.** Subtract $4\frac{1}{3} - 1\frac{3}{4}$.

**Solution.** Convert to improper fractions: $\frac{13}{3} - \frac{7}{4}$. LCD 12: $\frac{52}{12} - \frac{21}{12} = \frac{31}{12} = $ **$2\frac{7}{12}$**.

</div>

### Multiplying

Multiply the numerators and multiply the denominators. **Cancel common factors first** to keep the numbers small. Change mixed numbers to improper fractions before multiplying.

<div class="box example">

**Example 3.** Multiply $\frac{3}{8} \times \frac{4}{9}$ and $2\frac{1}{2} \times 1\frac{3}{5}$.

**Solution.** Cancel 4 with 8 (leaving 1 and 2) and 3 with 9 (leaving 1 and 3): $\frac{1}{2} \times \frac{1}{3} = $ **$\frac{1}{6}$**. Second: $\frac{5}{2} \times \frac{8}{5}$; cancel the 5s and divide 8 by 2: $\frac{4}{1} = $ **4**.

</div>

**"Of" means multiply.** $\frac{3}{5}$ of 40 is $\frac{3}{5} \times 40 = 3 \times 8 = 24$.

### Dividing

To divide by a fraction, multiply by its **reciprocal** (flip it). The reciprocal of $\frac{a}{b}$ is $\frac{b}{a}$; the reciprocal of 5 is $\frac{1}{5}$. Memory aid: **keep, change, flip**.

<div class="box example">

**Example 4.** Divide $\frac{3}{4} \div \frac{9}{10}$ and $6 \div \frac{2}{3}$.

**Solution.** $\frac{3}{4} \times \frac{10}{9} = \frac{30}{36} = $ **$\frac{5}{6}$**. And $6 \times \frac{3}{2} = $ **9**: there are nine $\frac{2}{3}$-sized pieces in 6.

</div>

### Complex fractions

A **complex fraction** has fractions in its numerator or denominator. Simplify the top and the bottom separately, then divide.

<div class="box example">

**Example 5.** Simplify $\dfrac{\frac{1}{2} + \frac{1}{3}}{1 - \frac{1}{6}}$.

**Solution.** Top: $\frac{3}{6} + \frac{2}{6} = \frac{5}{6}$. Bottom: $\frac{6}{6} - \frac{1}{6} = \frac{5}{6}$. So the fraction is $\frac{5}{6} \div \frac{5}{6} = $ **1**.

</div>

### Word problems with fractions

<div class="box example">

**Example 6.** A water tank is $\frac{2}{5}$ full. After 30 liters are added, it is $\frac{7}{10}$ full. How many liters does the full tank hold?

**Solution.** The 30 liters filled $\frac{7}{10} - \frac{2}{5} = \frac{7}{10} - \frac{4}{10} = \frac{3}{10}$ of the tank. If $\frac{3}{10}$ is 30 L, then $\frac{1}{10}$ is 10 L and the whole tank is **100 L**.

</div>

<div class="box example">

**Example 7.** Ben spent $\frac{1}{4}$ of his allowance on food and $\frac{2}{3}$ of the remainder on a book. He has ₱150 left. What was his allowance?

**Solution.** After food, $\frac{3}{4}$ is left. The book takes $\frac{2}{3}$ of that, leaving $\frac{1}{3} \times \frac{3}{4} = \frac{1}{4}$ of the allowance. So $\frac{1}{4}$ of the allowance is ₱150, and the allowance is **₱600**.

</div>

<div class="box warn">

**"Of the remainder" is not "of the whole".** In Example 7 the book is $\frac{2}{3}$ of what was left, not $\frac{2}{3}$ of ₱600. Track what each fraction is a fraction *of*.

</div>

<div class="box try">

**Try it**

1. $\frac{5}{6} - \frac{3}{8}$
2. $3\frac{2}{5} + 2\frac{3}{4}$
3. $\frac{14}{15} \times \frac{25}{28}$
4. $2\frac{1}{4} \div 1\frac{1}{8}$
5. $\dfrac{\frac{3}{4} - \frac{1}{2}}{\frac{1}{8}}$
6. How many $\frac{3}{4}$-meter pieces can be cut from a 12-meter rope?
7. A class has 40 students. $\frac{3}{8}$ are boys. How many girls are there?
8. After spending $\frac{2}{5}$ of her money, Carla had ₱360 left. How much did she have at first?

</div>

<div class="answers">

**Answers.** 1. $\frac{20}{24} - \frac{9}{24} = \frac{11}{24}$. 2. $\frac{68}{20} + \frac{55}{20} = \frac{123}{20} = 6\frac{3}{20}$. 3. $\frac{5}{6}$. 4. $\frac{9}{4} \times \frac{8}{9} = 2$. 5. $\frac{1}{4} \div \frac{1}{8} = 2$. 6. $12 \div \frac{3}{4} = 16$ pieces. 7. Boys $= 15$, so 25 girls. 8. ₱360 is $\frac{3}{5}$ of her money, so $\frac{1}{5}$ is ₱120 and she had ₱600.

</div>
