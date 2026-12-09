# Statistics, Counting and Probability

<p class="part-intro">This part covers reading data, summarizing it with averages and spread, counting arrangements, and measuring chance.</p>

## Reading Data and Graphs

**Data** can be **categorical** (colors, courses, provinces) or **numerical** (scores, heights, prices). A **frequency table** counts how often each value or interval occurs.

| Graph | Best for | Read it by |
|---|---|---|
| Bar graph | comparing categories | the height of each bar against the scale |
| Line graph | change over time | the slope between points (steeper means faster change) |
| Pie (circle) graph | parts of a whole | each sector's percent; its angle is percent × 360° |
| Histogram | frequencies of numerical intervals | bar heights; the bars touch because the intervals are continuous |
| Pictograph | simple counts | the key (one symbol = how many) |
| Scatter plot | the relationship between two variables | the trend: upward (positive), downward (negative) or none |
| Stem-and-leaf plot | the shape of a small data set | stems are leading digits, leaves the last digit |

<div class="fig">
<svg viewBox="0 0 360 200" width="330"><line x1="50" y1="170" x2="340" y2="170" stroke="#1b2233" stroke-width="1.4"/><line x1="50" y1="170" x2="50" y2="15" stroke="#1b2233" stroke-width="1.4"/><g stroke="#e3e7f1"><line x1="50" y1="137.5" x2="340" y2="137.5"/><line x1="50" y1="105" x2="340" y2="105"/><line x1="50" y1="72.5" x2="340" y2="72.5"/><line x1="50" y1="40" x2="340" y2="40"/></g><g fill="#2f5fd0"><rect x="65" y="105" width="38" height="65"/><rect x="120" y="80.6" width="38" height="89.4"/><rect x="175" y="88.75" width="38" height="81.25"/><rect x="230" y="56.25" width="38" height="113.75"/><rect x="285" y="31.9" width="38" height="138.1"/></g><g font-family="Segoe UI, Arial" font-size="11" fill="#1b2233" text-anchor="middle"><text x="84" y="185">Jan</text><text x="139" y="185">Feb</text><text x="194" y="185">Mar</text><text x="249" y="185">Apr</text><text x="304" y="185">May</text><text x="84" y="100">40</text><text x="139" y="76">55</text><text x="194" y="84">50</text><text x="249" y="52">70</text><text x="304" y="28">85</text></g><g font-family="Segoe UI, Arial" font-size="10" fill="#56617a" text-anchor="end"><text x="44" y="173">0</text><text x="44" y="140">20</text><text x="44" y="108">40</text><text x="44" y="76">60</text><text x="44" y="43">80</text></g><text x="56" y="12" font-family="Segoe UI, Arial" font-size="10.5" fill="#56617a">Sales (thousand ₱)</text></svg>
<div class="cap">Monthly sales of a small store.</div>
</div>

<div class="box example">

**Example 1.** Use the bar graph. (a) Between which two months did sales rise the most? (b) By what percent did sales grow from January to May? (c) What were the average monthly sales?

**Solution.** (a) The changes are +15, −5, +20, +15, so the biggest rise is **March to April** (+₱20,000). (b) $\frac{85 - 40}{40} = 1.125 = $ **112.5%**. (c) $\frac{40 + 55 + 50 + 70 + 85}{5} = \frac{300}{5} = $ **₱60,000**.

</div>

<div class="box example">

**Example 2.** A family budgets ₱20,000 a month. A pie chart shows food as 35%. How much is that, and what is the angle of its sector?

**Solution.** $0.35 \times 20{,}000 = $ **₱7,000**; the angle is $0.35 \times 360° = $ **126°**.

</div>

<div class="box warn">

**Check the scale.** A bar graph whose vertical axis starts at 40 instead of 0 makes small differences look huge. Always read the numbers on the axis, not the apparent size of the bars.

</div>

<div class="box try">

**Try it** (use the bar graph)

1. In which month were sales lowest? Highest?
2. What fraction of the five-month total came from May?
3. By what percent did sales fall from February to March?
4. In a pie chart, a sector has an angle of $72°$. What percent of the whole is it?

</div>

<div class="answers">

**Answers.** 1. January; May. 2. $\frac{85}{300} = \frac{17}{60}$ (about 28%). 3. $\frac{5}{55} \approx 9.1\%$. 4. $\frac{72}{360} = 20\%$.

</div>

## Measures of Center and Spread

### Mean, median and mode

<div class="box key">

- **Mean** (average): the sum of the values divided by how many there are.
- **Median:** the middle value after sorting. With an even number of values, it is the mean of the two middle values.
- **Mode:** the value that occurs most often. A set can have no mode or several modes.
- **Weighted mean:** $\dfrac{\sum (\text{value} \times \text{weight})}{\sum \text{weights}}$, used for grades with units.

</div>

<div class="box example">

**Example 1.** Find the mean, median, mode and range of 12, 15, 11, 18, 15, 20, 14. Then find the median of 4, 8, 6, 10.

**Solution.** Sorted: 11, 12, 14, 15, 15, 18, 20. Mean $= \frac{105}{7} = $ **15**. Median (4th value) $= $ **15**. Mode $= $ **15**. Range $= 20 - 11 = $ **9**. Second set sorted: 4, 6, 8, 10; median $= \frac{6 + 8}{2} = $ **7**.

</div>

<div class="box example">

**Example 2.** A student's grades: 90 in a 3-unit subject, 85 in a 4-unit subject and 80 in a 2-unit subject. Find the weighted average.

**Solution.** $\frac{90(3) + 85(4) + 80(2)}{3 + 4 + 2} = \frac{270 + 340 + 160}{9} = \frac{770}{9} \approx $ **85.56**.

</div>

<div class="box example">

**Example 3.** Quiz scores of 20 students:

| Score $x$ | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|
| Frequency $f$ | 2 | 5 | 8 | 4 | 1 |

Find the mean, median and mode.

**Solution.** $\sum fx = 10 + 30 + 56 + 32 + 9 = 137$, so the mean is $\frac{137}{20} = $ **6.85**. The median is the average of the 10th and 11th scores; counting up, scores 8 through 15 are 7s, so both are 7: median **7**. The mode is **7** (frequency 8).

</div>

<div class="box tip">

**Missing value.** The mean of 5 numbers is 18, so their sum is $5 \times 18 = 90$. If four of them are 15, 20, 16 and 22 (sum 73), the fifth is $90 - 73 = 17$. Work with **sums**, not averages.

**Shifting data.** Adding the same number to every value adds it to the mean, median and mode, but leaves the range and standard deviation unchanged. Multiplying every value by $k$ multiplies all of them by $k$.

</div>

### Measures of spread

<div class="box key">

- **Range** = highest − lowest.
- **Quartiles:** $Q_2$ is the median; $Q_1$ is the median of the lower half and $Q_3$ the median of the upper half. The **interquartile range** is $Q_3 - Q_1$.
- **Variance** $\sigma^2 = \dfrac{\sum (x - \mu)^2}{N}$ (the average squared distance from the mean $\mu$), and **standard deviation** $\sigma = \sqrt{\sigma^2}$. For a sample, divide by $n - 1$ instead of $n$.

</div>

<div class="box example">

**Example 4.** Find the standard deviation of 2, 4, 4, 4, 5, 5, 7, 9, and the quartiles of 3, 5, 7, 8, 9, 11, 13, 15.

**Solution.** The mean is $\frac{40}{8} = 5$. Squared distances: 9, 1, 1, 1, 0, 0, 4, 16, sum 32. Variance $= \frac{32}{8} = 4$, so **$\sigma = 2$**.

Second set: median $= \frac{8 + 9}{2} = 8.5$; $Q_1$ = median of 3, 5, 7, 8 $= 6$; $Q_3$ = median of 9, 11, 13, 15 $= 12$; IQR $= $ **6**.

</div>

### The normal curve

Many measurements (heights, test scores) follow a bell-shaped **normal distribution**. About **68%** of values lie within 1 standard deviation of the mean, **95%** within 2, and **99.7%** within 3. A **z-score** tells how many standard deviations a value is from the mean: $z = \frac{x - \mu}{\sigma}$.

Example: on a test with mean 75 and standard deviation 5, a score of 85 has $z = 2$; only about 2.5% of students score higher.

<div class="box try">

**Try it**

1. Find the mean, median and mode of 7, 3, 9, 3, 8, 6.
2. The average of 8 numbers is 25. When one number is removed, the average of the rest is 24. What number was removed?
3. A class of 30 has a mean score of 80; another class of 20 has a mean of 75. What is the mean of all 50 students?
4. Find the range and interquartile range of 10, 12, 15, 18, 20, 22, 25, 30.
5. Each value in a data set is increased by 5. What happens to the mean? To the standard deviation?
6. Scores have mean 60 and standard deviation 8. What percent of scores are between 52 and 68?

</div>

<div class="answers">

**Answers.** 1. Mean $\frac{36}{6} = 6$; sorted 3, 3, 6, 7, 8, 9, median 6.5; mode 3. 2. $200 - 7(24) = 200 - 168 = 32$. 3. $\frac{30(80) + 20(75)}{50} = \frac{3{,}900}{50} = 78$. 4. Range 20; $Q_1 = 13.5$, $Q_3 = 23.5$, IQR 10. 5. The mean rises by 5; the standard deviation stays the same. 6. About 68% (within 1 standard deviation).

</div>

## Counting: Permutations and Combinations

### The fundamental counting principle

If one choice can be made in $m$ ways and a second in $n$ ways, the two together can be made in $m \times n$ ways. It extends to any number of choices.

<div class="box example">

**Example 1.** You have 3 shirts, 4 pairs of pants and 2 pairs of shoes. How many outfits? How many license plates have 3 letters followed by 4 digits?

**Solution.** $3 \times 4 \times 2 = $ **24** outfits. Plates: $26^3 \times 10^4 = 17{,}576 \times 10{,}000 = $ **175,760,000**.

</div>

### Factorials

$n! = n \times (n - 1) \times \cdots \times 2 \times 1$, and $0! = 1$ by definition. $3! = 6$, $4! = 24$, $5! = 120$, $6! = 720$, $7! = 5{,}040$, $8! = 40{,}320$, $9! = 362{,}880$, $10! = 3{,}628{,}800$. Cancel before multiplying: $\frac{10!}{8!} = 10 \times 9 = 90$.

### Permutations: order matters

<div class="box key">

- Arranging $r$ of $n$ different objects in order: $P(n, r) = \dfrac{n!}{(n - r)!}$. All $n$ in a row: $n!$.
- With repeated objects: $\dfrac{n!}{a!\,b!\,\cdots}$, where $a, b, \ldots$ count the repeats.
- Around a circle: $(n - 1)!$ (rotations of the same seating count once).

</div>

<div class="box example">

**Example 2.** (a) In how many ways can gold, silver and bronze be awarded among 8 runners? (b) How many arrangements are there of the letters of MATH? Of BANANA? (c) In how many ways can 6 people sit around a round table?

**Solution.** (a) $8 \times 7 \times 6 = $ **336**. (b) $4! = $ **24**; BANANA has 6 letters with 3 A's and 2 N's: $\frac{6!}{3!\,2!} = \frac{720}{12} = $ **60**. (c) $5! = $ **120**.

</div>

### Combinations: order does not matter

<div class="box key">

Choosing $r$ of $n$ objects when order does not matter:
$$C(n, r) = \binom{n}{r} = \frac{n!}{r!\,(n - r)!}$$
Useful facts: $C(n, r) = C(n, n - r)$; $C(n, 1) = n$; $C(n, 2) = \frac{n(n - 1)}{2}$.

</div>

<div class="box tip">

**Does order matter?** Ask whether swapping two chosen items gives a different result. President and vice-president: yes, so it is a **permutation**. A committee of two: no, so it is a **combination**.

</div>

<div class="box example">

**Example 3.** (a) In how many ways can a committee of 3 be chosen from 8 people? (b) A committee needs 2 boys from 5 and 3 girls from 6. How many committees are possible? (c) If 10 people each shake hands once with everyone else, how many handshakes are there?

**Solution.** (a) $\frac{8 \times 7 \times 6}{3!} = $ **56**. (b) $C(5, 2) \times C(6, 3) = 10 \times 20 = $ **200**. (c) $C(10, 2) = $ **45**.

</div>

<div class="box example">

**Example 4.** How many 3-digit numbers can be made from the digits 0–9 with no digit repeated? How many of those are even?

**Solution.** The first digit cannot be 0: $9 \times 9 \times 8 = $ **648**. Even: if the last digit is 0, there are $9 \times 8 = 72$; if it is 2, 4, 6 or 8, the first digit has 8 choices (not 0, not the last digit) and the middle has 8: $4 \times 8 \times 8 = 256$. Total **328**.

</div>

<div class="box try">

**Try it**

1. A restaurant offers 4 soups, 6 main dishes and 3 desserts. How many three-course meals are possible?
2. Evaluate $\frac{12!}{10!\,2!}$.
3. In how many ways can 5 books be arranged on a shelf?
4. How many different arrangements are there of the letters of LEVEL?
5. A class elects a president, vice-president and secretary from 12 students. How many ways?
6. How many ways can 4 questions be chosen to answer out of 7?
7. How many diagonals does a 12-sided polygon have? (Hint: choose 2 vertices, then remove the sides.)

</div>

<div class="answers">

**Answers.** 1. 72. 2. $\frac{12 \times 11}{2} = 66$. 3. 120. 4. $\frac{5!}{2!\,2!} = 30$. 5. $12 \times 11 \times 10 = 1{,}320$. 6. $C(7, 4) = 35$. 7. $C(12, 2) - 12 = 66 - 12 = 54$.

</div>

## Probability

### The basic rule

When all outcomes are equally likely,
$$P(E) = \frac{\text{number of favorable outcomes}}{\text{total number of outcomes}}$$
A probability is between 0 (impossible) and 1 (certain). The **complement** "not $E$" has $P(\text{not } E) = 1 - P(E)$.

<div class="box key">

**Know these sample spaces**
- **One die:** 6 outcomes. **Two dice:** 36 outcomes.
- **Coins:** $n$ coins give $2^n$ outcomes.
- **A standard deck:** 52 cards in 4 suits (hearts and diamonds are red; clubs and spades are black), 13 ranks per suit (A, 2–10, J, Q, K). There are 12 face cards (J, Q, K) and 4 aces.

**Sums of two dice:**

| Sum | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Ways | 1 | 2 | 3 | 4 | 5 | 6 | 5 | 4 | 3 | 2 | 1 |

</div>

<div class="box example">

**Example 1.** (a) A die is rolled. Find $P(\text{even})$ and $P(\text{greater than } 4)$. (b) A card is drawn. Find $P(\text{heart})$, $P(\text{ace})$ and $P(\text{red face card})$. (c) Two dice are rolled. Find $P(\text{sum is } 7)$. (d) Three coins are tossed. Find $P(\text{exactly two heads})$ and $P(\text{at least one head})$.

**Solution.** (a) $\frac{3}{6} = \frac{1}{2}$; $\frac{2}{6} = \frac{1}{3}$. (b) $\frac{13}{52} = \frac{1}{4}$; $\frac{4}{52} = \frac{1}{13}$; $\frac{6}{52} = \frac{3}{26}$. (c) $\frac{6}{36} = \frac{1}{6}$. (d) HHT, HTH, THH: $\frac{3}{8}$. "At least one" is the complement of "none": $1 - \frac{1}{8} = \frac{7}{8}$.

</div>

### "Or" and "and"

<div class="box key">

- **Addition rule:** $P(A \text{ or } B) = P(A) + P(B) - P(A \text{ and } B)$. If $A$ and $B$ cannot happen together (**mutually exclusive**), just add.
- **Multiplication rule:** for **independent** events (one does not affect the other), $P(A \text{ and } B) = P(A) \times P(B)$. For **dependent** events, $P(A \text{ and } B) = P(A) \times P(B \text{ given } A)$.
- **Conditional probability:** $P(B \mid A) = \dfrac{P(A \text{ and } B)}{P(A)}$.

</div>

<div class="box example">

**Example 2.** (a) A card is drawn. Find $P(\text{king or heart})$. (b) A bag has 5 red and 3 blue marbles. Two are drawn without replacement. Find $P(\text{both red})$. What if the first is put back before the second draw?

**Solution.** (a) $\frac{4}{52} + \frac{13}{52} - \frac{1}{52} = \frac{16}{52} = $ **$\frac{4}{13}$** (subtract the king of hearts, counted twice). (b) $\frac{5}{8} \times \frac{4}{7} = \frac{20}{56} = $ **$\frac{5}{14}$**. With replacement: $\frac{5}{8} \times \frac{5}{8} = $ **$\frac{25}{64}$**.

</div>

<div class="box example">

**Example 3.** A committee of 3 is chosen at random from 4 boys and 5 girls. What is the probability that all three are girls?

**Solution.** $\frac{C(5, 3)}{C(9, 3)} = \frac{10}{84} = $ **$\frac{5}{42}$**.

</div>

### Odds and expected value

- **Odds in favor** of an event = favorable : unfavorable. If $P = \frac{1}{4}$, the odds in favor are $1 : 3$.
- **Expected value** = the sum of (each outcome's value × its probability): the average result per play in the long run. A game that pays ₱100 with probability $\frac{1}{10}$ and costs ₱20 otherwise has $E = 100(0.1) - 20(0.9) = -8$: you lose ₱8 per game on average.

<div class="box try">

**Try it**

1. A number from 1 to 20 is picked at random. Find the probability that it is prime.
2. Two dice are rolled. Find $P(\text{sum} = 10)$ and $P(\text{doubles})$.
3. A card is drawn. Find $P(\text{not a face card})$ and $P(\text{red or ace})$.
4. A coin is tossed and a die is rolled. Find $P(\text{heads and a 6})$.
5. A box has 4 good and 2 defective bulbs. Two are taken without replacement. Find $P(\text{both good})$.
6. The probability of rain is 0.3. What are the odds in favor of rain?
7. Four coins are tossed. Find $P(\text{at least one tail})$.

</div>

<div class="answers">

**Answers.** 1. Primes 2, 3, 5, 7, 11, 13, 17, 19: $\frac{8}{20} = \frac{2}{5}$. 2. $\frac{3}{36} = \frac{1}{12}$; $\frac{6}{36} = \frac{1}{6}$. 3. $\frac{40}{52} = \frac{10}{13}$; $\frac{26 + 4 - 2}{52} = \frac{28}{52} = \frac{7}{13}$. 4. $\frac{1}{2} \times \frac{1}{6} = \frac{1}{12}$. 5. $\frac{4}{6} \times \frac{3}{5} = \frac{2}{5}$. 6. $0.3 : 0.7 = 3 : 7$. 7. $1 - \frac{1}{16} = \frac{15}{16}$.

</div>
