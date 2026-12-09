# Spatial Reasoning

<p class="part-intro">Spatial items ask you to picture objects turning, flipping, folding and unfolding in your head. A few principles make them much easier than they look.</p>

## Mental Rotation and Mirror Images

### Rotation versus reflection

<div class="box key">

- A **rotation** turns a figure around a point. The figure keeps its "handedness": an F stays an F, just tilted.
- A **reflection** (mirror image) flips it over. An F becomes a backwards F, and **no rotation** can turn it back into a normal F.
- Rotating by 180° is the same as flipping both left–right **and** up–down.
- In diagrams, positive angles are usually **clockwise**.

</div>

<div class="box tip">

**To tell them apart, track two features.** For an F: where does the long stroke go, and which way do the two short arms point? Rotate the original in your mind until the long stroke matches; if the arms then point the wrong way, the choice is a mirror image.

</div>

<div class="box example">

**Example.** Which choice is the original figure rotated (not reflected)?

<!--fig:rotx_o-->

<!--fig:rotx_c-->

**Solution.** A is a mirror image. B and D are mirror images that have also been turned. **C** is the F turned 90° clockwise: its arms still point the same way relative to the long stroke.

</div>

### Mirror images and water images

- A **mirror image** (mirror placed beside the figure) swaps **left and right**; top and bottom stay.
- A **water image** (reflection in water below the figure) swaps **top and bottom**; left and right stay.
- Letters that look the same in a vertical mirror: A, H, I, M, O, T, U, V, W, X, Y. Letters that look the same in a water image: B, C, D, E, H, I, K, O, X.

<div class="box key">

**Clock in a mirror:** the time shown in a mirror is **11:60 − actual time** (that is, 12:00 minus the time). A clock showing 3:15 looks like **8:45** in a mirror (11:60 − 3:15 = 8:45). Check: 3:15 + 8:45 = 12:00.

</div>

<div class="box try">

**Try it.**

1. Which choice is the mirror image (left–right) of the original flag?

<!--fig:mir1_o-->

<!--fig:mir1_c-->

2. A clock shows 10:20. What time does its mirror image show?
3. Which of these words looks the same in a vertical mirror: TOT, BOB, MOM, DAD?
4. Is a figure rotated 180° the same as its mirror image?

</div>

<div class="answers">

**Answers.** 1. **B**: the flag now points left; top and bottom are unchanged. A is a water image (upside down), C is the original, and D is a mirror image but its flag is not shaded, unlike the original. 2. 11:60 − 10:20 = **1:40**. 3. **TOT** and **MOM** (B and D are not symmetric left to right). 4. No: a 180° rotation is a flip both left–right and up–down, while a mirror image flips only one way.

</div>

## Paper Folding and Punching

A square of paper is folded one or more times, a hole is punched, and the paper is unfolded. Which pattern of holes appears?

<div class="box key">

1. **Each fold doubles the holes.** One fold gives 2 holes per punch; two folds give 4; three folds give 8.
2. **Unfold one step at a time, in reverse order.** Each time you undo a fold, every hole is copied as a **mirror image across that fold line**.
3. A hole punched **on** a fold line becomes one larger hole (or a half-hole at an edge) instead of two.

</div>

<div class="box example">

**Example 1.** The paper is folded left onto right, and a hole is punched. Which shows the unfolded paper?

<!--fig:pfx1_steps-->

<!--fig:pfx1_c-->

**Solution.** Undo the fold: the hole is mirrored across the vertical fold line, from the right half to the matching place on the left half, at the same height. Two holes, side by side near the top: **B**.

</div>

<div class="box example">

**Example 2.** The paper is folded left onto right, then top onto bottom, and one hole is punched. Which shows the unfolded paper?

<!--fig:pfx2_steps-->

<!--fig:pfx2_c-->

**Solution.** Two folds, so 4 holes. Undo the second fold: the hole at the bottom right is copied to the top right. Undo the first fold: both are copied to the left half. Holes appear in all four quarters: **C**.

</div>

<div class="box try long">

**Try it.**

**1.** The paper is folded top onto bottom, and a hole is punched.

<!--fig:pf1_steps-->

<!--fig:pf1_c-->

**2.** The paper is folded left onto right, and two holes are punched.

<!--fig:pf2_steps-->

<!--fig:pf2_c-->

</div>

<div class="answers">

**Answers.** 1. **A**: undoing the horizontal fold mirrors the hole from the bottom half to the top half, in the same column. 2. **B**: each hole is mirrored across the vertical fold line. The hole near the top (just right of the fold) gets a twin just left of the fold, near the top; the hole near the bottom right gets a twin near the bottom left. Choices A and D mirror them the wrong way.

</div>

## Cube Nets and Counting Figures

### Cube nets

A **net** is a flat pattern that folds into a solid. A cube has 6 faces, and there are exactly **11** different nets of a cube.

<div class="box key">

**A pattern of 6 squares folds into a cube only if:**
- it contains no **2 × 2 block** of squares (four faces cannot meet at one corner of a cube);
- it has no line of **5 or more** squares in a row;
- when it has a row of 4, the other two squares are on **opposite sides** of that row (one above, one below).

**Opposite faces:** in a straight line of squares, faces separated by exactly one square are opposite. In a row of four, the 1st and 3rd are opposite, and so are the 2nd and 4th. The two flaps above and below a row of four are opposite each other.

</div>

<!--fig:nets_valid-->

<!--fig:nets_invalid-->

<div class="box example">

**Example.** In this net, which face is opposite A? Opposite E?

<!--fig:net_labeled-->

**Solution.** In the row A B C D, A and C are opposite (one square between them), and so are B and D. E (above B) and F (below B) are opposite. So **C** is opposite A, and **F** is opposite E.

</div>

### Counting figures

Counting all the triangles, squares or rectangles in a figure is a common item. Count **systematically**: single pieces first, then shapes made of two pieces, then three, and so on.

<div class="box key">

- **Triangle divided by lines from the top vertex:** if the base is split into $n$ segments, there are $\frac{n(n + 1)}{2}$ triangles.
- **Squares in an $n \times n$ grid:** $1^2 + 2^2 + \cdots + n^2$.
- **Rectangles in a grid** with $h$ horizontal lines and $v$ vertical lines: $C(h, 2) \times C(v, 2)$ (choose two horizontal and two vertical lines).

</div>

<div class="box try">

**Try it.** Count the shapes in each figure.

<!--fig:count_figs-->

1. How many triangles are in figure 1 (a square with both diagonals)?
2. How many triangles are in figure 2?
3. How many squares are in figure 3 (a 3 × 3 grid)?
4. How many rectangles (including squares) are in figure 4?
5. In this net, which face is opposite Q? Opposite T?

<!--fig:net_practice-->

</div>

<div class="answers">

**Answers.** 1. **8**: four small triangles, plus four large ones (each half of the square, made of two small triangles). 2. **6**: the base is split into 3 segments, so $\frac{3 \times 4}{2} = 6$ (three single triangles, two made of two pieces, one made of all three). 3. **14**: nine 1 × 1, four 2 × 2 and one 3 × 3. 4. **18**: 3 horizontal and 4 vertical lines, so $C(3, 2) \times C(4, 2) = 3 \times 6 = 18$. 5. In the row P Q R S, **S** is opposite Q. T (above P) and U (below R) are on opposite sides of the row, so **U** is opposite T.

</div>
