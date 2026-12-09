# Foundations of Logic

<p class="part-intro">Logic is the study of correct reasoning: when does a conclusion really follow from what we know? This part covers arguments, conditional statements, syllogisms and the common errors called fallacies.</p>

## Arguments, Deduction and Induction

### What an argument is

In logic, an **argument** is a set of statements in which some (the **premises**) are offered as reasons for another (the **conclusion**).

<div class="box key">

**Indicator words**
- Conclusion: *therefore, thus, hence, so, consequently, it follows that, which means*
- Premise: *because, since, for, given that, as, the reason is*

*Since all metals conduct electricity (premise) and copper is a metal (premise), copper conducts electricity (conclusion).*

</div>

### Deductive and inductive reasoning

<div class="box key">

- **Deductive reasoning** moves from general principles to a specific conclusion. If the argument is **valid** and its premises are **true**, the conclusion **must** be true. *All mammals breathe air. Whales are mammals. So whales breathe air.*
- **Inductive reasoning** moves from specific observations to a general conclusion that is **probable**, not certain. *Every mango tree I have seen bears fruit in summer, so mango trees fruit in summer.* New evidence can overturn it.

</div>

### Valid and sound

- An argument is **valid** if the conclusion follows from the premises: **if** the premises were true, the conclusion would have to be true. Validity is about the **form**, not about whether the premises are actually true.
- An argument is **sound** if it is valid **and** its premises are actually true.

<div class="box example">

**Example.** *All birds can fly. Penguins are birds. Therefore, penguins can fly.*

**Solution.** The argument is **valid**: if all birds could fly, and penguins are birds, penguins would fly. But it is **not sound**, because the first premise is false. In logic tests, you usually judge validity: assume the premises are true, even when they are odd.

</div>

<div class="box try">

**Try it**

1. Find the conclusion: *The road is wet, so it probably rained, since wet roads usually mean rain.*
2. Deductive or inductive? *Every time I heat ice, it melts. So heating ice always melts it.*
3. Valid or invalid? *All teachers are kind. Mr. Reyes is kind. Therefore, Mr. Reyes is a teacher.*
4. Can a valid argument have a false conclusion? Explain.

</div>

<div class="answers">

**Answers.** 1. *It probably rained.* 2. Inductive (from observations to a general rule). 3. Invalid: kind people need not be teachers. 4. Yes, if at least one premise is false (as in the penguin example). A valid argument with all true premises cannot have a false conclusion.

</div>

## Statements and Conditionals

### Compound statements

A **statement** (proposition) is a sentence that is either true or false. Statements combine with logical connectives. Let $p$ and $q$ be statements.

<div class="box key">

| Connective | Symbol | Read | True when |
|---|---|---|---|
| Negation | $\neg p$ | not $p$ | $p$ is false |
| Conjunction | $p \wedge q$ | $p$ and $q$ | **both** are true |
| Disjunction | $p \vee q$ | $p$ or $q$ | **at least one** is true |
| Conditional | $p \to q$ | if $p$, then $q$ | in every case **except** $p$ true and $q$ false |
| Biconditional | $p \leftrightarrow q$ | $p$ if and only if $q$ | both have the same truth value |

</div>

| $p$ | $q$ | $p \wedge q$ | $p \vee q$ | $p \to q$ | $p \leftrightarrow q$ |
|---|---|---|---|---|---|
| T | T | T | T | T | T |
| T | F | F | T | **F** | F |
| F | T | F | T | T | F |
| F | F | F | F | T | T |

A conditional "If you study, you will pass" is broken only if you study and **do not** pass. If you do not study, the promise is not broken, whatever happens.

### Negations

<div class="box key">

- $\neg(p \wedge q)$ is $\neg p \vee \neg q$, and $\neg(p \vee q)$ is $\neg p \wedge \neg q$ (**De Morgan's laws**). *"Not (rich and famous)" means "not rich or not famous".*
- The negation of **"All A are B"** is **"Some A are not B"** (not "No A are B").
- The negation of **"Some A are B"** is **"No A are B"**.
- The negation of **"If $p$, then $q$"** is **"$p$ and not $q$"**.

</div>

### The conditional and its relatives

<div class="box key">

For the conditional "If $p$, then $q$" (*If it rains, the ground is wet*):

| Form | Statement | Equivalent to the original? |
|---|---|---|
| Converse | If $q$, then $p$ (*If the ground is wet, it rained*) | **No** |
| Inverse | If not $p$, then not $q$ (*If it doesn't rain, the ground isn't wet*) | **No** |
| **Contrapositive** | If not $q$, then not $p$ (*If the ground isn't wet, it didn't rain*) | **Yes** |

The converse and the inverse are equivalent to each other, but not to the original.

</div>

### Necessary and sufficient conditions, "only if" and "unless"

<div class="box key">

In "If $p$, then $q$": $p$ is **sufficient** for $q$ (it guarantees $q$), and $q$ is **necessary** for $p$ (without $q$, no $p$).

| Words | Means |
|---|---|
| If $p$, then $q$ / $p$ implies $q$ / All $p$ are $q$ | $p \to q$ |
| $p$ **only if** $q$ | $p \to q$ (*You can vote only if you are registered*: voting → registered) |
| $p$ **if** $q$ | $q \to p$ |
| $p$ **unless** $q$ | if not $q$, then $p$ (*I will go unless it rains*: no rain → I go) |
| No $p$ without $q$ | $p \to q$ |
| $p$ **if and only if** $q$ | $p \to q$ and $q \to p$ |

</div>

### Valid and invalid argument forms

<div class="box key">

**Valid forms**
- **Modus ponens** (affirming the antecedent): If $p$, then $q$. $p$. Therefore $q$.
- **Modus tollens** (denying the consequent): If $p$, then $q$. Not $q$. Therefore not $p$.
- **Hypothetical syllogism** (chain): If $p$, then $q$. If $q$, then $r$. Therefore, if $p$, then $r$.
- **Disjunctive syllogism:** $p$ or $q$. Not $p$. Therefore $q$.

**Invalid forms (fallacies)**
- **Affirming the consequent:** If $p$, then $q$. $q$. Therefore $p$. ✗ *If it rains, the ground is wet. The ground is wet. So it rained.* (A sprinkler could have wet it.)
- **Denying the antecedent:** If $p$, then $q$. Not $p$. Therefore not $q$. ✗ *If it rains, the ground is wet. It didn't rain. So the ground isn't wet.*

</div>

<div class="box try">

**Try it**

1. Write the converse, inverse and contrapositive of: *If a number is divisible by 4, it is even.* Which are true?
2. *If Ana passes the UPCAT, she will enroll in UP. Ana did not enroll in UP.* What follows?
3. *If Ana passes the UPCAT, she will enroll in UP. Ana enrolled in UP.* Does it follow that she passed the UPCAT (according to the argument's form)?
4. Rewrite as an if-then statement: *You can join the team only if you attend practice.*
5. Rewrite: *The plants will die unless they are watered.*
6. What is the negation of *Some students are absent*?
7. Is being a square necessary or sufficient for being a rectangle?

</div>

<div class="answers">

**Answers.** 1. Converse: if a number is even, it is divisible by 4 (false: 6). Inverse: if a number is not divisible by 4, it is not even (false: 6). Contrapositive: if a number is not even, it is not divisible by 4 (true). 2. Ana did not pass the UPCAT (modus tollens). 3. No: that is affirming the consequent; she might have enrolled another way. 4. If you join the team, then you attend practice. 5. If the plants are not watered, they will die. 6. No students are absent. 7. Sufficient (every square is a rectangle), but not necessary.

</div>

## Categorical Syllogisms

### The four kinds of categorical statements

| Form | Statement | Example |
|---|---|---|
| Universal affirmative | **All** S are P | All dogs are mammals. |
| Universal negative | **No** S are P | No fish are mammals. |
| Particular affirmative | **Some** S are P | Some students are athletes. |
| Particular negative | **Some** S are **not** P | Some fruits are not sweet. |

<div class="box warn">

In logic, **"some" means "at least one, possibly all."** "Some students passed" does not mean that some failed. Also, "All A are B" does **not** mean "All B are A": all mangoes are fruits, but not all fruits are mangoes.

</div>

**Converting statements** (swapping subject and predicate):
- "No A are B" ↔ "No B are A" (valid).
- "Some A are B" ↔ "Some B are A" (valid).
- "All A are B" → only "Some B are A", not "All B are A".
- "Some A are not B" cannot be converted.

### Testing syllogisms with diagrams

A **syllogism** has two premises and a conclusion linking three terms. The surest test is to **draw circles** (Venn or Euler diagrams) in every way the premises allow. A conclusion follows only if it is true in **every** possible drawing.

<div class="fig"><svg viewBox="0 0 600 156" width="560"><g fill="none" stroke-width="2"><circle cx="75" cy="68" r="52" stroke="#a15c00"/><circle cx="75" cy="80" r="24" stroke="#2f5fd0"/><circle cx="195" cy="68" r="30" stroke="#2f5fd0"/><circle cx="262" cy="68" r="30" stroke="#a15c00"/></g><g stroke-width="2"><circle cx="352" cy="68" r="36" stroke="#2f5fd0" fill="#2f5fd0" fill-opacity="0.12"/><circle cx="400" cy="68" r="36" stroke="#a15c00" fill="#a15c00" fill-opacity="0.12"/></g><g fill="none" stroke-width="2"><circle cx="520" cy="68" r="55" stroke="#16805a"/><circle cx="520" cy="78" r="36" stroke="#a15c00"/><circle cx="520" cy="88" r="17" stroke="#2f5fd0"/></g><g font-family="Segoe UI, Arial" font-size="13" font-weight="700" text-anchor="middle"><text x="75" y="36" fill="#a15c00">B</text><text x="75" y="85" fill="#2f5fd0">A</text><text x="195" y="73" fill="#2f5fd0">A</text><text x="262" y="73" fill="#a15c00">B</text><text x="338" y="73" fill="#2f5fd0">A</text><text x="414" y="73" fill="#a15c00">B</text><text x="520" y="32" fill="#16805a">C</text><text x="520" y="58" fill="#a15c00">B</text><text x="520" y="93" fill="#2f5fd0">A</text></g><g font-family="Segoe UI, Arial" font-size="11" fill="#3b4256" text-anchor="middle"><text x="75" y="142">All A are B</text><text x="228" y="142">No A are B</text><text x="376" y="142">Some A are B</text><text x="520" y="142">All A are B, all B are C</text></g></svg><div class="cap">The shaded overlap in the third diagram holds the A's that are B. In the fourth, A sits inside C, so all A are C.</div></div>

<div class="box key">

**Quick rules for valid syllogisms**
1. From two negative premises, nothing follows.
2. If one premise is negative, any valid conclusion is negative.
3. From two "some" (particular) premises, nothing follows.
4. If one premise is particular, any valid conclusion is particular.
5. The middle term (the one in both premises but not the conclusion) must be used about **all** of its members in at least one premise.

</div>

<div class="box example">

**Examples.**
- All A are B. All B are C. → **All A are C.** ✓
- All A are B. Some C are A. → **Some C are B.** ✓
- No A are B. All C are A. → **No C are B.** ✓
- All A are B. Some B are C. → Some A are C? ✗ Not necessarily: the B's that are C might not include any A.
- Some A are B. Some B are C. → Nothing definite follows. ✗

</div>

### The statement–conclusion format

Tests often give statements and two conclusions, and ask which follow: only I, only II, either, neither, or both.

<div class="box example">

**Example.** *Statements: All pens are books. Some books are tables.* *Conclusions: I. Some pens are tables. II. Some tables are books.*

**Solution.** II follows: "Some books are tables" converts to "Some tables are books". I does not: the books that are tables might not include any pens. **Only II follows.**

</div>

<div class="box try">

**Try it** (say what follows, if anything)

1. All engineers are graduates. All graduates are literate. → ?
2. No reptiles are mammals. All snakes are reptiles. → ?
3. Some athletes are students. All students are young. → ?
4. All roses are flowers. Some flowers are red. Does "Some roses are red" follow?
5. Statements: *No cup is a plate. All plates are dishes.* Conclusions: *I. No cup is a dish. II. Some dishes are not cups.*

</div>

<div class="answers">

**Answers.** 1. All engineers are literate. 2. No snakes are mammals. 3. Some athletes are young. 4. No: the red flowers might not include roses. 5. Only II follows. The plates are dishes that are not cups, so some dishes are not cups; but cups could still be other kinds of dishes, so I does not follow.

</div>

## Logical Fallacies

A **fallacy** is an error in reasoning that makes an argument seem stronger than it is.

<div class="box key">

| Fallacy | What happens | Example |
|---|---|---|
| **Ad hominem** | attacks the person instead of the argument | *Don't listen to her views on taxes; she can't even manage her own money.* |
| **Straw man** | distorts the opponent's position to make it easier to attack | *She wants fewer exams? So she thinks students shouldn't learn anything.* |
| **False dilemma** (either–or) | presents only two options when more exist | *Either we ban all cars or the city will choke.* |
| **Slippery slope** | claims one step will lead to a chain of disasters, without evidence | *If we let students redo one quiz, soon nobody will study at all.* |
| **Hasty generalization** | draws a broad conclusion from too few cases | *My two classmates from Cebu are late, so people from Cebu are always late.* |
| **Circular reasoning** (begging the question) | the conclusion is assumed in a premise | *He is trustworthy because he is an honest man.* |
| **Appeal to authority** | relies on an authority outside their expertise | *A famous actor says this medicine cures cancer, so it must.* |
| **Bandwagon** (appeal to popularity) | something is right because many believe it | *Everyone is buying this phone, so it's the best.* |
| **Appeal to emotion / pity** | uses feelings in place of reasons | *You must give me a high grade; I'll be so sad otherwise.* |
| **Red herring** | changes the subject to distract | *Why worry about pollution when there's so much traffic?* |
| **Post hoc** (false cause) | assumes that because B followed A, A caused B | *I wore my lucky socks and passed, so the socks made me pass.* |
| **Tu quoque** ("you too") | rejects criticism by pointing to the critic's behavior | *Why should I stop smoking? You smoke too.* |
| **Appeal to ignorance** | claims something is true because it hasn't been proven false | *No one has proven ghosts don't exist, so they do.* |
| **Equivocation** | uses a word in two different senses | *A feather is light; what is light cannot be dark; so a feather cannot be dark.* |
| **False analogy** | compares two things that differ in an important way | *Employees are like nails: you have to hit them on the head to make them work.* |

</div>

<div class="box try">

**Try it** (name the fallacy)

1. *You can't believe his research on vaccines; he's not even good-looking.*
2. *We can either cancel the fair or let it be ruined by rain.*
3. *Ever since the new principal arrived, our team keeps winning. She must be a good coach.*
4. *This app must be the best; it has ten million downloads.*
5. *If we raise the jeepney fare by one peso, prices of everything will skyrocket and people will starve.*
6. *This newspaper never lies, because its front page says it always tells the truth.*

</div>

<div class="answers">

**Answers.** 1. Ad hominem. 2. False dilemma. 3. Post hoc (false cause). 4. Bandwagon. 5. Slippery slope. 6. Circular reasoning.

</div>
