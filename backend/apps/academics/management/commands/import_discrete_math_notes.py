"""
Idempotent import command for CodexPetra_Discrete_Mathematics_Notes.docx.

What it does safely:
1. Soft-deactivates (is_active=False, is_published=False) ONLY the four legacy
   Discrete Mathematics topics so NO historical data, questions, attempts, or
   student progress records are deleted.
2. Creates/updates the exact 6 new Propositional Logic topics with full,
   unabridged educational content, truth tables, diagrams, worked examples,
   GATE tips, and quick revision sections.
3. Imports all 95 original practice questions (is_pyq=False) under their
   corresponding topics, avoiding duplicates on repeated runs.
"""

from django.core.management.base import BaseCommand
from django.db import transaction
from apps.academics.models import Subject, Topic
from apps.questions.models import Question


OLD_TOPIC_SLUGS = [
    "propositional-logic",
    "sets-relations-functions",
    "combinatorics",
    "graph-theory",
]

TOPICS_DATA = [
    # -------------------------------------------------------------------------
    # TOPIC 1
    # -------------------------------------------------------------------------
    {
        "order_index": 1,
        "name": "Introduction to Propositions",
        "slug": "introduction-to-propositions",
        "summary": "Declarative statements, truth values, atomic vs. compound propositions, predicates, and paradoxes.",
        "diagrams": [
            {
                "url": "/images/notes/propositions-types-diagram.svg",
                "alt": "Types of propositions diagram: Proposition (Declarative, T or F), Atomic (No logical connective), Compound (Uses logical connectives).",
                "caption": "Types of Propositions — Proposition (Declarative, T or F), Atomic (No logical connective), and Compound (Uses logical connectives).",
            }
        ],
        "concept_notes": """## Introduction and definition

A proposition is a declarative statement that has exactly one truth value: true or false. A false statement is still a proposition. We use lowercase letters such as p, q and r to represent propositions.

## Types of propositions

An atomic proposition cannot be split into smaller propositions using logical connectives. A compound proposition is built using connectives such as AND, OR or NOT. For example, p: 2 is even; q: 3 is prime; p ∧ q: 2 is even and 3 is prime.

| Statement | Classification | Reason |
| --- | --- | --- |
| 7 + 4 = 10 | False proposition | It has a definite truth value. |
| Delhi is in India | True proposition | A factual statement. |
| Close the door | Not a proposition | Command. |
| Are you tired? | Not a proposition | Question. |
| What a lovely day! | Not a proposition | Exclamation. |
| x + 3 = 5 | Predicate | Depends on x. |
| 2 + 3 = 5 and 4 is even | Compound, true | Combines two propositions. |

## Predicates and paradoxes

P(x): x + 3 = 5 is an open statement. P(2) is true and P(4) is false. A self-referential sentence such as “This sentence is false” creates a paradox in classical logic and has no consistent classical truth value. Do not assume every self-referential sentence is false; context matters.

> **GATE tip and revision:** Ask: Is it declarative? Is its truth value fixed in context? A false equation is a proposition; an unassigned variable usually gives a predicate. A future statement can be a proposition even if its truth is not yet known.""",
        "quick_revision": """- A **proposition** must be declarative and have **exact truth value T or F** (never both, never neither).
- A **false statement** is still a valid proposition (e.g., `7 + 4 = 10`).
- **Commands, questions, and exclamations** are **not** propositions.
- Statements with an **unassigned variable** (e.g., `x + 3 = 5`) are **predicates** (open statements), not propositions.
- **Atomic** = no logical connective; **Compound** = built using connectives (`AND`, `OR`, `NOT`).
- A **paradox** (e.g., “This sentence is false”) has no consistent classical truth value.
- A **future statement** can be a proposition if date and location/context are fixed, even if its truth is not yet known.""",
        "questions": [
            {
                "type": "MCQ",
                "statement": "Classify the following statement: 2 + 3 = 5",
                "options": [
                    "True proposition.",
                    "False proposition.",
                    "Not a proposition: command.",
                    "Predicate; variable is unspecified.",
                ],
                "answer": 0,
                "explanation": "Answer: True proposition. It is a declarative mathematical statement whose truth value is definitely true.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: 7 + 4 = 10",
                "options": [
                    "True proposition.",
                    "False proposition.",
                    "Not a proposition: question.",
                    "Predicate; depends on a variable.",
                ],
                "answer": 1,
                "explanation": "Answer: False proposition. A false declarative statement is still a proposition because it has a definite truth value (false).",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: Open the door",
                "options": [
                    "True proposition.",
                    "False proposition.",
                    "Not a proposition: command.",
                    "Not a proposition: question.",
                ],
                "answer": 2,
                "explanation": "Answer: Not a proposition: command. Commands (imperative sentences) do not have a truth value.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: Is 10 prime?",
                "options": [
                    "False proposition.",
                    "Not a proposition: command.",
                    "Not a proposition: question.",
                    "Predicate.",
                ],
                "answer": 2,
                "explanation": "Answer: Not a proposition: question. Interrogative sentences ask for information rather than asserting true or false.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: x > 10",
                "options": [
                    "True proposition.",
                    "False proposition.",
                    "Predicate; x is unspecified.",
                    "Not a proposition: exclamation.",
                ],
                "answer": 2,
                "explanation": "Answer: Predicate; x is unspecified. Its truth value depends on the value assigned to x.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: Mumbai is in India",
                "options": [
                    "True proposition.",
                    "False proposition.",
                    "Not a proposition: command.",
                    "Paradox; no consistent classical truth value.",
                ],
                "answer": 0,
                "explanation": "Answer: True proposition. It is a factual declarative statement that is definitely true.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: 5 + 6 = 2",
                "options": [
                    "True proposition.",
                    "False proposition.",
                    "Predicate.",
                    "Not a proposition: exclamation.",
                ],
                "answer": 1,
                "explanation": "Answer: False proposition. It has a definite truth value (false), so it is still a proposition.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: What a bright day!",
                "options": [
                    "True proposition.",
                    "Not a proposition: command.",
                    "Not a proposition: question.",
                    "Not a proposition: exclamation.",
                ],
                "answer": 3,
                "explanation": "Answer: Not a proposition: exclamation. Exclamatory sentences express emotion and have no truth value.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: Two plus two is four",
                "options": [
                    "True proposition.",
                    "False proposition.",
                    "Predicate.",
                    "Not a proposition: command.",
                ],
                "answer": 0,
                "explanation": "Answer: True proposition. It is a declarative statement that is definitely true.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: Do not go there",
                "options": [
                    "False proposition.",
                    "Not a proposition: command.",
                    "Not a proposition: question.",
                    "Not a proposition: exclamation.",
                ],
                "answer": 1,
                "explanation": "Answer: Not a proposition: command. It is an instruction/order, not a declarative statement.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: P(5): 5 + 6 = 2",
                "options": [
                    "True proposition.",
                    "False proposition.",
                    "Predicate.",
                    "Not a proposition: question.",
                ],
                "answer": 1,
                "explanation": "Answer: False proposition. Because the variable is substituted with 5, it now has a definite truth value (false).",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: p: 3 is odd and 4 is even",
                "options": [
                    "Atomic, true.",
                    "Compound, true.",
                    "Compound, false.",
                    "Predicate.",
                ],
                "answer": 1,
                "explanation": "Answer: Compound, true. It combines two true propositions using the logical connective AND.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: 9 is prime",
                "options": [
                    "True proposition.",
                    "False proposition.",
                    "Predicate.",
                    "Not a proposition: exclamation.",
                ],
                "answer": 1,
                "explanation": "Answer: False proposition. Since 9 = 3 × 3, the statement is definitely false and therefore a false proposition.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: P(x): x² = 4",
                "options": [
                    "True proposition.",
                    "False proposition.",
                    "Predicate.",
                    "Paradox; no consistent classical truth value.",
                ],
                "answer": 2,
                "explanation": "Answer: Predicate. Its truth value depends on the unassigned variable x.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: P(2): 2² = 4",
                "options": [
                    "True proposition.",
                    "False proposition.",
                    "Predicate.",
                    "Not a proposition: command.",
                ],
                "answer": 0,
                "explanation": "Answer: True proposition. Substituting x = 2 fixes the truth value to true (since 2² = 4).",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: 7 is even",
                "options": [
                    "True proposition.",
                    "False proposition.",
                    "Predicate.",
                    "Not a proposition: question.",
                ],
                "answer": 1,
                "explanation": "Answer: False proposition. It is a declarative statement whose truth value is definitely false.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: This sentence is false",
                "options": [
                    "True proposition.",
                    "False proposition.",
                    "Predicate.",
                    "Paradox; no consistent classical truth value.",
                ],
                "answer": 3,
                "explanation": "Answer: Paradox; no consistent classical truth value. If assumed true it must be false, and if assumed false it must be true.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: Is the fan on?",
                "options": [
                    "True proposition.",
                    "Not a proposition: command.",
                    "Not a proposition: question.",
                    "Not a proposition: exclamation.",
                ],
                "answer": 2,
                "explanation": "Answer: Not a proposition: question. Questions cannot be assigned a truth value of true or false.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: It will rain tomorrow in Delhi",
                "options": [
                    "Not a proposition: exclamation.",
                    "Not a proposition: command.",
                    "Proposition if the date and location are fixed; truth may be unknown.",
                    "Paradox; no consistent classical truth value.",
                ],
                "answer": 2,
                "explanation": "Answer: Proposition if the date and location are fixed; truth may be unknown. A future statement can be a proposition even if its truth is not yet known.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the following statement: 10 is greater than 3",
                "options": [
                    "True proposition.",
                    "False proposition.",
                    "Predicate.",
                    "Not a proposition: question.",
                ],
                "answer": 0,
                "explanation": "Answer: True proposition. It is a declarative statement that is definitely true.",
            },
        ],
    },
    # -------------------------------------------------------------------------
    # TOPIC 2
    # -------------------------------------------------------------------------
    {
        "order_index": 2,
        "name": "Logical Connectives",
        "slug": "logical-connectives",
        "summary": "NOT, AND, OR, XOR, implication, biconditional, truth tables, and operator precedence.",
        "diagrams": [],
        "concept_notes": """## Logical connectives

Connectives combine or modify propositions. NOT reverses a truth value. AND is true only when both inputs are true. Inclusive OR is true when at least one is true. XOR is true when exactly one is true.

Implication p → q is false only when p is true and q is false. p is the antecedent; q is the consequent. Biconditional p ↔ q is true when both have the same truth value.

### Truth table for binary connectives

| p | q | p ∧ q | p ∨ q | p → q | p ↔ q | p ⊕ q |
| --- | --- | --- | --- | --- | --- | --- |
| T | T | T | T | T | T | F |
| T | F | F | T | F | F | T |
| F | T | F | T | T | F | T |
| F | F | F | F | T | T | F |

### Truth table for negation (NOT)

| p | ¬p |
| --- | --- |
| T | F |
| F | T |

## Examples and working

Let p = I study; q = I practise. p ∧ q means I study and practise. p ∨ q allows both. p ⊕ q means exactly one. p → q means if I study, then I practise. p ↔ q means I study if and only if I practise.

Mathematical example: if n is divisible by 4, then n is even. For n = 6, the antecedent is false, so the implication is true. For n = 4, both are true. A counterexample requires true antecedent and false consequent.

## Truth tables and precedence

For n distinct variables, use 2ⁿ rows. Common precedence: NOT, AND, OR, implication, biconditional; use parentheses to remove ambiguity. Example: p = T, q = F, r = T. Then ¬q = T; p ∧ ¬q = T; (p ∧ ¬q) → r = T.""",
        "quick_revision": """- **NOT (`¬p`):** flips the truth value.
- **AND (`p ∧ q`):** true **only** when both inputs are `T`.
- **Inclusive OR (`p ∨ q`):** true when **at least one** input is `T`.
- **XOR (`p ⊕ q`):** true when **exactly one** input is `T`.
- **Implication (`p → q`):** false **only** when `p = T` and `q = F`. (`p` = antecedent, `q` = consequent).
- **Biconditional (`p ↔ q`):** true when both inputs have the **same** truth value.
- **Truth table rows:** `2ⁿ` rows for `n` distinct variables.
- **Precedence:** `¬` (NOT) → `∧` (AND) → `∨` (OR) → `→` (implication) → `↔` (biconditional).""",
        "questions": [
            {
                "type": "MCQ",
                "statement": "Evaluate the expression: T ∧ F",
                "options": ["T", "F"],
                "answer": 1,
                "explanation": "Answer: F. AND (∧) is true only when both inputs are true.",
            },
            {
                "type": "MCQ",
                "statement": "Evaluate the expression: T ∨ F",
                "options": ["T", "F"],
                "answer": 0,
                "explanation": "Answer: T. Inclusive OR (∨) is true when at least one input is true.",
            },
            {
                "type": "MCQ",
                "statement": "Evaluate the expression: T ⊕ T",
                "options": ["T", "F"],
                "answer": 1,
                "explanation": "Answer: F. XOR (⊕) is true only when exactly one input is true.",
            },
            {
                "type": "MCQ",
                "statement": "Evaluate the expression: F → F",
                "options": ["T", "F"],
                "answer": 0,
                "explanation": "Answer: T. Implication (p → q) is false only when the antecedent is T and the consequent is F.",
            },
            {
                "type": "MCQ",
                "statement": "Evaluate the expression: T → F",
                "options": ["T", "F"],
                "answer": 1,
                "explanation": "Answer: F. This is the unique falsifying case of implication: true antecedent and false consequent.",
            },
            {
                "type": "MCQ",
                "statement": "Evaluate the expression: F ↔ F",
                "options": ["T", "F"],
                "answer": 0,
                "explanation": "Answer: T. Biconditional (↔) is true when both inputs have the same truth value.",
            },
            {
                "type": "MCQ",
                "statement": "Evaluate the expression: ¬F",
                "options": ["T", "F"],
                "answer": 0,
                "explanation": "Answer: T. NOT (¬) reverses a truth value.",
            },
            {
                "type": "NAT",
                "statement": "How many rows are required in a truth table for 3 distinct propositional variables?",
                "options": None,
                "answer": 8,
                "explanation": "Answer: 8. For n distinct variables, use 2ⁿ rows: 2³ = 8.",
            },
            {
                "type": "NAT",
                "statement": "How many rows are required in a truth table for 4 distinct propositional variables?",
                "options": None,
                "answer": 16,
                "explanation": "Answer: 16. For n distinct variables, use 2ⁿ rows: 2⁴ = 16.",
            },
            {
                "type": "MCQ",
                "statement": "Evaluate the expression: F ⊕ T",
                "options": ["T", "F"],
                "answer": 0,
                "explanation": "Answer: T. XOR (⊕) is true because exactly one input is true.",
            },
            {
                "type": "MCQ",
                "statement": "Evaluate the expression: ¬(T ∧ F)",
                "options": ["T", "F"],
                "answer": 0,
                "explanation": "Answer: T. First T ∧ F = F; then ¬F = T.",
            },
            {
                "type": "MCQ",
                "statement": "Evaluate the expression: (T ∨ F) ∧ F",
                "options": ["T", "F"],
                "answer": 1,
                "explanation": "Answer: F. First T ∨ F = T; then T ∧ F = F.",
            },
            {
                "type": "MCQ",
                "statement": "Evaluate the expression: F → T",
                "options": ["T", "F"],
                "answer": 0,
                "explanation": "Answer: T. Because the antecedent is false, the implication is vacuously true.",
            },
            {
                "type": "MCQ",
                "statement": "Evaluate the expression: T ↔ F",
                "options": ["T", "F"],
                "answer": 1,
                "explanation": "Answer: F. The two inputs have different truth values, so the biconditional is false.",
            },
            {
                "type": "MCQ",
                "statement": "Evaluate the expression: ¬T ∨ F",
                "options": ["T", "F"],
                "answer": 1,
                "explanation": "Answer: F. By precedence, NOT evaluates first: ¬T = F; then F ∨ F = F.",
            },
        ],
    },
    # -------------------------------------------------------------------------
    # TOPIC 3
    # -------------------------------------------------------------------------
    {
        "order_index": 3,
        "name": "Converting English Sentences to Propositional Logic",
        "slug": "converting-english-sentences-to-propositional-logic",
        "summary": "English-to-logic translation patterns, necessary vs. sufficient conditions, and verification steps.",
        "diagrams": [
            {
                "url": "/images/notes/english-to-logic-steps.svg",
                "alt": "Three steps: Identify (Simple statements), Translate (Choose connective), Verify (Read back).",
                "caption": "Translation workflow — Identify simple statements → Translate by choosing connective → Verify by reading back in English.",
            }
        ],
        "concept_notes": """## Translation rules

First assign letters to simple statements. Identify the connective and the direction of implication. Finally check the expression by reading it back in English.

| English pattern | Expression |
| --- | --- |
| p and q | p ∧ q |
| p or q (inclusive) | p ∨ q |
| not p | ¬p |
| p if q | q → p |
| p only if q | p → q |
| p iff q | p ↔ q |
| p sufficient for q | p → q |
| p necessary for q | q → p |
| neither p nor q | ¬p ∧ ¬q |
| not both p and q | ¬(p ∧ q) |

## Necessary and sufficient

In p → q, p is sufficient for q and q is necessary for p. “Only if” introduces a necessary condition. Do not reverse the arrow just because the word “if” appears.

## Solved examples

1. Let p = number is even, q = number is divisible by 4. “If a number is divisible by 4, it is even” becomes q → p. The condition divisible by 4 comes first in the arrow.

2. “A number is divisible by 4 only if it is even” becomes q → p. Evenness is necessary for divisibility by 4.

3. Let p = I attend class, q = I submit work. “I neither attend class nor submit work” becomes ¬p ∧ ¬q. “I do not do both” becomes ¬(p ∧ q); it allows one or neither.""",
        "quick_revision": """- **Workflow:** Identify simple statements → Translate connective & arrow direction → Verify by reading back.
- **`p if q`** = `q → p` (condition after “if” is the antecedent).
- **`p only if q`** = `p → q` (“only if” introduces the **necessary** condition).
- **`p sufficient for q`** = `p → q`; **`p necessary for q`** = `q → p`.
- **`neither p nor q`** = `¬p ∧ ¬q` (neither one happens).
- **`not both p and q`** = `¬(p ∧ q)` (allows one or neither).
- **`p unless q` (inclusive)** = `¬q → p`, equivalent to `p ∨ q`.""",
        "questions": [
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: p if q",
                "options": ["p → q", "q → p", "p ↔ q", "p ∧ q"],
                "answer": 1,
                "explanation": "Answer: q → p. In “p if q”, q is the condition (antecedent) that implies p.",
            },
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: p only if q",
                "options": ["p → q", "q → p", "p ↔ q", "¬p ∨ ¬q"],
                "answer": 0,
                "explanation": "Answer: p → q. “Only if” introduces a necessary condition, so q goes on the right side of the arrow.",
            },
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: p iff q",
                "options": ["p → q", "q → p", "p ↔ q", "p ⊕ q"],
                "answer": 2,
                "explanation": "Answer: p ↔ q. “iff” stands for “if and only if” (biconditional).",
            },
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: Neither p nor q",
                "options": ["¬(p ∧ q)", "¬p ∧ ¬q", "¬p ∨ q", "p ⊕ q"],
                "answer": 1,
                "explanation": "Answer: ¬p ∧ ¬q. Both p and q must be false.",
            },
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: Not both p and q",
                "options": ["¬p ∧ ¬q", "¬(p ∧ q)", "p ∧ ¬q", "¬p ∧ q"],
                "answer": 1,
                "explanation": "Answer: ¬(p ∧ q). It allows one or neither statement to hold, just not both together.",
            },
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: p is sufficient for q",
                "options": ["p → q", "q → p", "p ↔ q", "p ∧ q"],
                "answer": 0,
                "explanation": "Answer: p → q. In p → q, p is sufficient for q.",
            },
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: p is necessary for q",
                "options": ["p → q", "q → p", "¬p → q", "p ↔ q"],
                "answer": 1,
                "explanation": "Answer: q → p. In q → p, p is necessary for q.",
            },
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: p and not q",
                "options": ["p ∨ ¬q", "¬(p ∧ q)", "p ∧ ¬q", "¬p ∧ q"],
                "answer": 2,
                "explanation": "Answer: p ∧ ¬q.",
            },
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: Either p or q, but not both",
                "options": ["p ∨ q", "p ∧ q", "p ↔ q", "p ⊕ q"],
                "answer": 3,
                "explanation": "Answer: p ⊕ q. Exclusive OR means exactly one of p or q is true.",
            },
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: If p then not q",
                "options": ["p → ¬q", "¬p → q", "¬q → p", "p ∧ ¬q"],
                "answer": 0,
                "explanation": "Answer: p → ¬q.",
            },
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: Not p or q",
                "options": ["¬(p ∨ q)", "¬p ∨ q", "¬p ∧ q", "p ∨ ¬q"],
                "answer": 1,
                "explanation": "Answer: ¬p ∨ q. By precedence, NOT applies to p first before OR.",
            },
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: p unless q (inclusive)",
                "options": [
                    "p ∧ ¬q",
                    "¬p → q, equivalent to ¬p ∨ q",
                    "¬q → p, equivalent to p ∨ q",
                    "p → q",
                ],
                "answer": 2,
                "explanation": "Answer: ¬q → p, equivalent to p ∨ q. “p unless q” means if not q, then p.",
            },
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: Both p and q",
                "options": ["p ∧ q", "p ∨ q", "p → q", "p ⊕ q"],
                "answer": 0,
                "explanation": "Answer: p ∧ q.",
            },
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: p is false",
                "options": ["p", "¬p", "¬¬p", "p → F"],
                "answer": 1,
                "explanation": "Answer: ¬p.",
            },
            {
                "type": "MCQ",
                "statement": "Translate into propositional logic: p only if q and r",
                "options": [
                    "(q ∧ r) → p",
                    "p → (q ∧ r)",
                    "p ∧ (q ∨ r)",
                    "p ↔ (q ∧ r)",
                ],
                "answer": 1,
                "explanation": "Answer: p → (q ∧ r). “Only if” places the necessary condition (q ∧ r) on the right side of the arrow.",
            },
        ],
    },
    # -------------------------------------------------------------------------
    # TOPIC 4
    # -------------------------------------------------------------------------
    {
        "order_index": 4,
        "name": "Converse, Inverse and Contrapositive",
        "slug": "converse-inverse-and-contrapositive",
        "summary": "Conditional forms, truth-table equivalences, counterexamples, and GATE tips.",
        "diagrams": [],
        "concept_notes": """## Conditional forms

| Form | Expression |
| --- | --- |
| Original | p → q |
| Converse | q → p |
| Inverse | ¬p → ¬q |
| Contrapositive | ¬q → ¬p |

Converse: swap the two statements. Inverse: negate both. Contrapositive: swap and negate both. Original and contrapositive are equivalent; converse and inverse are equivalent. The original and converse need not be equivalent.

| p | q | Original | Converse | Inverse | Contrapositive |
| --- | --- | --- | --- | --- | --- |
| T | T | T | T | T | T |
| T | F | F | T | T | F |
| F | T | T | F | F | T |
| F | F | T | T | T | T |

## Worked example

Original: If an integer is divisible by 4, it is even (true). Converse: If it is even, it is divisible by 4 (false: 6). Inverse: If it is not divisible by 4, it is not even (false: 6). Contrapositive: If it is not even, it is not divisible by 4 (true).

> **GATE tip:** To disprove a universal implication, find one case where its antecedent is true and consequent false. For “if p then q,” the counterexample must satisfy p and not q.""",
        "quick_revision": """- **Original:** `p → q`  |  **Contrapositive:** `¬q → ¬p`  *(always equivalent!)*
- **Converse:** `q → p`  |  **Inverse:** `¬p → ¬q`  *(always equivalent!)*
- Original and converse are **not** always equivalent.
- **Counterexample** to `p → q`: find one case where `p = T` and `q = F` (e.g., `6` is even but not divisible by `4`).
- Original is false only at `p = T, q = F`; Converse and Inverse are false only at `p = F, q = T`.""",
        "questions": [
            {
                "type": "MCQ",
                "statement": "What is the converse of p → q?",
                "options": ["q → p", "¬p → ¬q", "¬q → ¬p", "p ↔ q"],
                "answer": 0,
                "explanation": "Answer: q → p. To form the converse, swap the two statements.",
            },
            {
                "type": "MCQ",
                "statement": "What is the inverse of p → q?",
                "options": ["q → p", "¬p → ¬q", "¬q → ¬p", "p → ¬q"],
                "answer": 1,
                "explanation": "Answer: ¬p → ¬q. To form the inverse, negate both statements without swapping.",
            },
            {
                "type": "MCQ",
                "statement": "What is the contrapositive of p → q?",
                "options": ["q → p", "¬p → ¬q", "¬q → ¬p", "¬p ∨ ¬q"],
                "answer": 2,
                "explanation": "Answer: ¬q → ¬p. To form the contrapositive, swap and negate both statements.",
            },
            {
                "type": "MCQ",
                "statement": "Which conditional form is logically equivalent to p → q?",
                "options": ["q → p", "¬p → ¬q", "¬q → ¬p", "p ∧ q"],
                "answer": 2,
                "explanation": "Answer: ¬q → ¬p. The original implication and its contrapositive have identical truth tables.",
            },
            {
                "type": "MCQ",
                "statement": "What is the converse of “if odd then not even”?",
                "options": [
                    "If not even, then odd (for integers).",
                    "If not odd, then even.",
                    "If even, then not odd.",
                    "If odd, then even.",
                ],
                "answer": 0,
                "explanation": "Answer: If not even, then odd (for integers). Swap the antecedent (“odd”) and consequent (“not even”).",
            },
            {
                "type": "MCQ",
                "statement": "What is the contrapositive of “if divisible by 6 then divisible by 3”?",
                "options": [
                    "If divisible by 3, then divisible by 6.",
                    "If not divisible by 6, then not divisible by 3.",
                    "If not divisible by 3, then not divisible by 6.",
                    "If divisible by 3, then not divisible by 6.",
                ],
                "answer": 2,
                "explanation": "Answer: If not divisible by 3, then not divisible by 6. Swap and negate both clauses.",
            },
            {
                "type": "NAT",
                "statement": "Give the counterexample integer from the notes that disproves “if even → divisible by 4”:",
                "options": None,
                "answer": 6,
                "explanation": "Answer: 6. It is even (antecedent true) and not divisible by 4 (consequent false).",
            },
            {
                "type": "MCQ",
                "statement": "Are inverse and converse equivalent?",
                "options": ["Yes.", "No."],
                "answer": 0,
                "explanation": "Answer: Yes. Both q → p and ¬p → ¬q have identical truth values (false only when p = F, q = T).",
            },
            {
                "type": "MCQ",
                "statement": "Are original and converse always equivalent?",
                "options": ["Yes.", "No."],
                "answer": 1,
                "explanation": "Answer: No. They differ whenever p ≠ q.",
            },
            {
                "type": "MCQ",
                "statement": "What is the inverse of p → ¬q?",
                "options": ["¬p → q.", "¬q → p.", "q → ¬p.", "p → q."],
                "answer": 0,
                "explanation": "Answer: ¬p → q. Negate both sides: ¬p and ¬(¬q) ≡ q.",
            },
            {
                "type": "MCQ",
                "statement": "What is the contrapositive of ¬p → q?",
                "options": ["q → ¬p.", "¬q → p.", "p → ¬q.", "¬p → ¬q."],
                "answer": 1,
                "explanation": "Answer: ¬q → p. Swap and negate both sides: ¬q and ¬(¬p) ≡ p.",
            },
            {
                "type": "MCQ",
                "statement": "What is the converse of p → ¬q?",
                "options": ["¬q → p.", "¬p → q.", "q → ¬p.", "p → q."],
                "answer": 0,
                "explanation": "Answer: ¬q → p. Swap the antecedent and consequent.",
            },
            {
                "type": "MCQ",
                "statement": "The original implication (p → q) is false when?",
                "options": [
                    "p = T, q = T.",
                    "p = T, q = F.",
                    "p = F, q = T.",
                    "p = F, q = F.",
                ],
                "answer": 1,
                "explanation": "Answer: p = T, q = F.",
            },
            {
                "type": "MCQ",
                "statement": "The converse (q → p) is false when?",
                "options": [
                    "p = T, q = T.",
                    "p = T, q = F.",
                    "p = F, q = T.",
                    "p = F, q = F.",
                ],
                "answer": 2,
                "explanation": "Answer: p = F, q = T. The converse q → p is false only when q = T and p = F.",
            },
            {
                "type": "MCQ",
                "statement": "The inverse of p → q is false when?",
                "options": [
                    "p = T, q = T.",
                    "p = T, q = F.",
                    "p = F, q = T.",
                    "p = F, q = F.",
                ],
                "answer": 2,
                "explanation": "Answer: p = F, q = T. The inverse ¬p → ¬q is false when ¬p = T (p = F) and ¬q = F (q = T).",
            },
        ],
    },
    # -------------------------------------------------------------------------
    # TOPIC 5
    # -------------------------------------------------------------------------
    {
        "order_index": 5,
        "name": "Tautology, Contradiction and Contingency",
        "slug": "tautology-contradiction-and-contingency",
        "summary": "Classifying propositional formulas using truth tables: always true, always false, or mixed.",
        "diagrams": [],
        "concept_notes": """## Classification

A tautology is true for every assignment. A contradiction is false for every assignment. A contingency is true for some assignments and false for others. Construct a truth table and inspect the final column.

### Single-variable classification table

| p | ¬p | p ∨ ¬p | p ∧ ¬p |
| --- | --- | --- | --- |
| T | F | T | F |
| F | T | T | F |

The third column is a tautology; the fourth is a contradiction.

### Two-variable classification table

| p | q | p → q | (p ∧ q) → p | (p → q) ∧ p ∧ ¬q |
| --- | --- | --- | --- | --- |
| T | T | T | T | F |
| T | F | F | T | F |
| F | T | T | T | F |
| F | F | T | T | F |

p → q is a contingency. (p ∧ q) → p is a tautology. (p → q) ∧ p ∧ ¬q is a contradiction: it requires both an implication and its falsifying case. p → p is always true, so it is a tautology.""",
        "quick_revision": """- **Tautology:** final column is **all `T`** (true for every assignment). Examples: `p ∨ ¬p`, `p → p`, `(p ∧ q) → p`, `p ↔ p`.
- **Contradiction:** final column is **all `F`** (false for every assignment). Examples: `p ∧ ¬p`, `p ⊕ p`, `(p → q) ∧ p ∧ ¬q`.
- **Contingency:** final column has **both `T` and `F`**. Examples: `p → q`, `p ∧ q`, `p ∨ q`, `p ↔ q`.""",
        "questions": [
            {
                "type": "MCQ",
                "statement": "Classify the formula: p ∨ ¬p",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 0,
                "explanation": "Answer: Tautology. It evaluates to T for every truth assignment of p.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the formula: p ∧ ¬p",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 1,
                "explanation": "Answer: Contradiction. It evaluates to F for every truth assignment of p.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the formula: p → q",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 2,
                "explanation": "Answer: Contingency. It is false at (p=T, q=F) and true otherwise.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the formula: (p ∧ q) → p",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 0,
                "explanation": "Answer: Tautology. Whenever p ∧ q is true, p is necessarily true.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the formula: (p → q) ∧ p ∧ ¬q (Part A)",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 1,
                "explanation": "Answer: Contradiction. It requires both an implication and its falsifying case.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the formula: p → p",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 0,
                "explanation": "Answer: Tautology. p → p is always true for both p = T and p = F.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the formula: p ∧ q",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 2,
                "explanation": "Answer: Contingency. True only when both p and q are T; false otherwise.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the formula: p ∨ q",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 2,
                "explanation": "Answer: Contingency. False only when both p and q are F; true otherwise.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the formula: ¬(p ∧ ¬p)",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 0,
                "explanation": "Answer: Tautology. Negating a contradiction yields a tautology.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the formula: p ↔ p",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 0,
                "explanation": "Answer: Tautology. Every proposition always has the same truth value as itself.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the formula: ¬(p ∨ ¬p)",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 1,
                "explanation": "Answer: Contradiction. Negating a tautology yields a contradiction.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the formula: p ⊕ p",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 1,
                "explanation": "Answer: Contradiction. Both inputs are always equal, so XOR is always false.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the formula: p ↔ q",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 2,
                "explanation": "Answer: Contingency. True when p and q match; false when they differ.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the formula: p → (p ∨ q)",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 0,
                "explanation": "Answer: Tautology. Whenever p is true, p ∨ q is also true.",
            },
            {
                "type": "MCQ",
                "statement": "Classify the formula: (p → q) ∧ p ∧ ¬q (Part B)",
                "options": ["Tautology.", "Contradiction.", "Contingency."],
                "answer": 1,
                "explanation": "Answer: Contradiction. An implication and its counterexample cannot both hold simultaneously.",
            },
        ],
    },
    # -------------------------------------------------------------------------
    # TOPIC 6
    # -------------------------------------------------------------------------
    {
        "order_index": 6,
        "name": "Logical Equivalences and De Morgan's Laws",
        "slug": "logical-equivalences-and-de-morgans-laws",
        "summary": "Core equivalence laws, De Morgan's laws with verification table, and worked simplifications.",
        "diagrams": [],
        "concept_notes": """## Logical equivalence

Two expressions are logically equivalent if their truth values match for every assignment. Write ≡ for equivalence. To prove equivalence, compare final truth-table columns or apply valid laws.

| Law | Equivalence |
| --- | --- |
| Identity | p ∧ T ≡ p; p ∨ F ≡ p |
| Domination | p ∨ T ≡ T; p ∧ F ≡ F |
| Idempotent | p ∧ p ≡ p; p ∨ p ≡ p |
| Double negation | ¬¬p ≡ p |
| Complement | p ∨ ¬p ≡ T; p ∧ ¬p ≡ F |
| Commutative | p ∧ q ≡ q ∧ p; p ∨ q ≡ q ∨ p |
| Associative | (p ∧ q) ∧ r ≡ p ∧ (q ∧ r); similarly for ∨ |
| Distributive | p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r); dual for ∨ |
| Implication | p → q ≡ ¬p ∨ q |
| Biconditional | p ↔ q ≡ (p → q) ∧ (q → p) |
| Contrapositive | p → q ≡ ¬q → ¬p |

## De Morgan's laws

Negating AND changes it to OR and negates each input. Negating OR changes it to AND and negates each input.

- `¬(p ∧ q) ≡ ¬p ∨ ¬q`
- `¬(p ∨ q) ≡ ¬p ∧ ¬q`

| p | q | ¬(p ∧ q) | ¬p ∨ ¬q | ¬(p ∨ q) | ¬p ∧ ¬q |
| --- | --- | --- | --- | --- | --- |
| T | T | F | F | F | F |
| T | F | T | T | F | F |
| F | T | T | T | F | F |
| F | F | T | T | T | T |

## Worked simplification

`¬(p ∧ ¬q) ≡ ¬p ∨ ¬¬q ≡ ¬p ∨ q ≡ p → q`. First apply De Morgan’s law, then double negation, then implication equivalence.

`¬(p ∨ q) ∨ p ≡ (¬p ∧ ¬q) ∨ p ≡ p ∨ ¬q`, by distribution and complement. Check: `(p ∨ ¬p) ∧ (p ∨ ¬q) ≡ p ∨ ¬q`.""",
        "quick_revision": """- **De Morgan’s laws:** `¬(p ∧ q) ≡ ¬p ∨ ¬q` and `¬(p ∨ q) ≡ ¬p ∧ ¬q`.
- **Implication law:** `p → q ≡ ¬p ∨ q`; **Negation of implication:** `¬(p → q) ≡ p ∧ ¬q`.
- **Identity:** `p ∧ T ≡ p`, `p ∨ F ≡ p`.
- **Domination:** `p ∨ T ≡ T`, `p ∧ F ≡ F`.
- **Complement:** `p ∨ ¬p ≡ T`, `p ∧ ¬p ≡ F`.
- **Double negation:** `¬¬p ≡ p`; **Idempotent:** `p ∧ p ≡ p`, `p ∨ p ≡ p`.
- **Contrapositive:** `p → q ≡ ¬q → ¬p`; **Biconditional:** `p ↔ q ≡ (p → q) ∧ (q → p)`.""",
        "questions": [
            {
                "type": "MCQ",
                "statement": "Simplify using logical equivalence laws: ¬(p ∧ q)",
                "options": ["¬p ∨ ¬q", "¬p ∧ ¬q", "p ∨ ¬q", "¬p ∨ q"],
                "answer": 0,
                "explanation": "Answer: ¬p ∨ ¬q. By De Morgan's law, negating AND changes it to OR and negates each input.",
            },
            {
                "type": "MCQ",
                "statement": "Simplify using logical equivalence laws: ¬(p ∨ q)",
                "options": ["¬p ∨ ¬q", "¬p ∧ ¬q", "p ∧ ¬q", "¬p ∧ q"],
                "answer": 1,
                "explanation": "Answer: ¬p ∧ ¬q. By De Morgan's law, negating OR changes it to AND and negates each input.",
            },
            {
                "type": "MCQ",
                "statement": "Simplify using logical equivalence laws: ¬¬p",
                "options": ["p", "¬p", "T", "F"],
                "answer": 0,
                "explanation": "Answer: p. By the double negation law, ¬¬p ≡ p.",
            },
            {
                "type": "MCQ",
                "statement": "Rewrite using logical equivalence laws: p → q",
                "options": ["¬p ∨ q", "p ∨ ¬q", "¬p ∧ q", "p ∧ ¬q"],
                "answer": 0,
                "explanation": "Answer: ¬p ∨ q. By implication equivalence, p → q ≡ ¬p ∨ q.",
            },
            {
                "type": "MCQ",
                "statement": "Simplify using logical equivalence laws: p ∨ ¬p",
                "options": ["T", "F", "p", "¬p"],
                "answer": 0,
                "explanation": "Answer: T. By the complement law, p ∨ ¬p ≡ T.",
            },
            {
                "type": "MCQ",
                "statement": "Simplify using logical equivalence laws: p ∧ ¬p",
                "options": ["T", "F", "p", "¬p"],
                "answer": 1,
                "explanation": "Answer: F. By the complement law, p ∧ ¬p ≡ F.",
            },
            {
                "type": "MCQ",
                "statement": "Simplify using logical equivalence laws: p ∧ T",
                "options": ["p", "¬p", "T", "F"],
                "answer": 0,
                "explanation": "Answer: p. By the identity law, p ∧ T ≡ p.",
            },
            {
                "type": "MCQ",
                "statement": "Simplify using logical equivalence laws: p ∨ F",
                "options": ["p", "¬p", "T", "F"],
                "answer": 0,
                "explanation": "Answer: p. By the identity law, p ∨ F ≡ p.",
            },
            {
                "type": "MCQ",
                "statement": "Simplify using logical equivalence laws: p ∨ T",
                "options": ["p", "¬p", "T", "F"],
                "answer": 2,
                "explanation": "Answer: T. By the domination law, p ∨ T ≡ T.",
            },
            {
                "type": "MCQ",
                "statement": "Simplify using logical equivalence laws: p ∧ F",
                "options": ["p", "¬p", "T", "F"],
                "answer": 3,
                "explanation": "Answer: F. By the domination law, p ∧ F ≡ F.",
            },
            {
                "type": "MCQ",
                "statement": "Simplify using logical equivalence laws: p ∨ p",
                "options": ["p", "¬p", "T", "F"],
                "answer": 0,
                "explanation": "Answer: p. By the idempotent law, p ∨ p ≡ p.",
            },
            {
                "type": "MCQ",
                "statement": "Simplify using logical equivalence laws: ¬(p → q)",
                "options": ["p ∧ ¬q", "¬p ∨ q", "¬p ∧ q", "p ∨ ¬q"],
                "answer": 0,
                "explanation": "Answer: p ∧ ¬q. Because p → q ≡ ¬p ∨ q, negating it gives ¬(¬p ∨ q) ≡ p ∧ ¬q.",
            },
            {
                "type": "MCQ",
                "statement": "Simplify using logical equivalence laws: ¬(p ∧ ¬q)",
                "options": ["¬p ∨ q", "¬p ∧ q", "p ∨ ¬q", "p ∧ ¬q"],
                "answer": 0,
                "explanation": "Answer: ¬p ∨ q. Apply De Morgan's law and double negation: ¬p ∨ ¬¬q ≡ ¬p ∨ q.",
            },
            {
                "type": "MCQ",
                "statement": "What is the contrapositive of p → q?",
                "options": ["¬q → ¬p", "q → p", "¬p → ¬q", "¬p ∨ ¬q"],
                "answer": 0,
                "explanation": "Answer: ¬q → ¬p. By the contrapositive law, p → q ≡ ¬q → ¬p.",
            },
            {
                "type": "MCQ",
                "statement": "Rewrite using the biconditional equivalence law: p ↔ q",
                "options": [
                    "(p → q) ∧ (q → p)",
                    "(p → q) ∨ (q → p)",
                    "(p ∧ q) → p",
                    "¬p ∨ q",
                ],
                "answer": 0,
                "explanation": "Answer: (p → q) ∧ (q → p). By the biconditional equivalence law.",
            },
        ],
    },
]


class Command(BaseCommand):
    help = "Idempotently imports Discrete Mathematics Propositional Logic notes, diagrams, and 95 practice questions."

    @transaction.atomic
    def handle(self, *args, **options):
        dm_subject = Subject.objects.filter(slug="discrete-mathematics").first()
        if not dm_subject:
            dm_subject = Subject.objects.filter(name__icontains="Discrete Mathematics").first()
        if not dm_subject:
            self.stderr.write(self.style.ERROR("Discrete Mathematics subject not found in database!"))
            return

        self.stdout.write(f"Target Subject: {dm_subject.name} (id={dm_subject.id}, slug={dm_subject.slug})")

        # 1. Soft-deactivate legacy topics (NEVER permanently delete!)
        archived_count = 0
        for old_slug in OLD_TOPIC_SLUGS:
            old_topic = Topic.objects.filter(subject=dm_subject, slug=old_slug).first()
            if old_topic:
                if old_topic.is_active or old_topic.is_published:
                    old_topic.is_active = False
                    old_topic.is_published = False
                    old_topic.save(update_fields=["is_active", "is_published", "updated_at"])
                    archived_count += 1
                    self.stdout.write(self.style.WARNING(f"  Archived legacy topic (preserved data): {old_topic.name}"))
                else:
                    self.stdout.write(f"  Legacy topic already archived: {old_topic.name}")

        # 2. Upsert the 6 new topics & their practice questions
        topics_created = 0
        topics_updated = 0
        questions_created = 0
        questions_updated = 0

        for t_data in TOPICS_DATA:
            topic, created = Topic.objects.update_or_create(
                subject=dm_subject,
                slug=t_data["slug"],
                defaults={
                    "name": t_data["name"],
                    "order_index": t_data["order_index"],
                    "summary": t_data["summary"],
                    "concept_notes": t_data["concept_notes"],
                    "quick_revision": t_data["quick_revision"],
                    "diagrams": t_data["diagrams"],
                    "is_active": True,
                    "is_published": True,
                },
            )
            if created:
                topics_created += 1
            else:
                topics_updated += 1

            for q_data in t_data["questions"]:
                q_obj, q_created = Question.objects.update_or_create(
                    topic=topic,
                    statement=q_data["statement"],
                    defaults={
                        "question_type": q_data["type"],
                        "options": q_data["options"],
                        "correct_answer": q_data["answer"],
                        "detailed_explanation": q_data["explanation"],
                        "marks": 1,
                        "negative_mark": 0.0,
                        "is_pyq": False,  # Original practice questions, NOT GATE PYQs!
                        "pyq_year": None,
                        "difficulty": "Easy",
                    },
                )
                if q_created:
                    questions_created += 1
                else:
                    questions_updated += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"\nImport Complete! Legacy archived: {archived_count} | "
                f"Topics created: {topics_created}, updated: {topics_updated} | "
                f"Questions created: {questions_created}, updated: {questions_updated}"
            )
        )
