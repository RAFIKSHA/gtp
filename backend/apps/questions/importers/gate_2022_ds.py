"""
Verified GATE CSE 2022 Programming & Data Structures PYQs (IIT Kharagpur Official Paper).
Statements, options, marks, and official answer keys verified against IIT Kharagpur
GATE 2022 CS master question paper and final official answer key.
"""

from apps.questions.importers.common import import_cs_ds_pyqs
from apps.questions.importers.gate_2023_ds import GATE_2023_EXTRA_TOPICS_SPEC


GATE_2022_EXTRA_TOPICS_SPEC = list(GATE_2023_EXTRA_TOPICS_SPEC) + [
    {
        "slug": "queue",
        "name": "Queue",
        "order_index": 23,
        "summary": "FIFO queues, circular queues, two-queue simulations, and queue reversal operations.",
    },
]


GATE_2022_CS_DS_QUESTIONS = [
    {
        "external_key": "gate-2022-cs-q11",
        "topic_slug": "time-complexity",
        "subtopic": "Asymptotic Growth of f(n^2) vs f(n)^2",
        "paper_set": "CS",
        "question_number": 11,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "Which one of the following statements is TRUE for all positive functions f(n)?"
        ),
        "options": [
            "f(n^2) = Θ(f(n)^2), when f(n) is a polynomial",
            "f(n^2) = o(f(n)^2)",
            "f(n^2) = O(f(n)^2), when f(n) is an exponential function",
            "f(n^2) = Ω(f(n)^2)",
        ],
        "correct_answer": 0,
        "detailed_explanation": (
            "- (A) True: For any positive polynomial f(n) of degree d, f(n) = Θ(n^d). Then f(n^2) = Θ((n^2)^d) = Θ(n^{2d}), "
            "and (f(n))^2 = (Θ(n^d))^2 = Θ(n^{2d}), so f(n^2) = Θ(f(n)^2).\n"
            "- (B) False: Counterexample f(n) = n gives f(n^2) = n^2 = (f(n))^2, not o(n^2).\n"
            "- (C) False: For exponential f(n) = 2^n, f(n^2) = 2^{n^2} grows strictly faster than (f(n))^2 = 2^{2n}.\n"
            "- (D) False: Counterexample f(n) = 2^{-n} gives f(n^2) = 2^{-n^2} < 2^{-2n} = (f(n))^2.\n\n"
            "Official GATE 2022 CS Key: (A)."
        ),
        "source_reference": "GATE CSE 2022, Q.11 — IIT Kharagpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2022-cs-q15",
        "topic_slug": "linked-lists",
        "subtopic": "In-Place O(1)-Space Singly Linked List Reversal",
        "paper_set": "CS",
        "question_number": 15,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "Consider the problem of reversing a singly linked list of length n (e.g., transforming "
            "head -> a -> b -> c -> NULL into head -> c -> b -> a -> NULL).\n\n"
            "Which one of the following statements is TRUE about the time complexity of algorithms that "
            "solve the above problem in O(1) space?"
        ),
        "options": [
            "The best algorithm for the problem takes Θ(n) time in the worst case",
            "The best algorithm for the problem takes Θ(n log n) time in the worst case",
            "The best algorithm for the problem takes Θ(n^2) time in the worst case",
            "It is not possible to reverse a singly linked list in O(1) space",
        ],
        "correct_answer": 0,
        "detailed_explanation": (
            "1. Iterative pointer reversal uses three local pointers (`prev`, `curr`, `next`), taking O(1) auxiliary space.\n"
            "2. Each of the n nodes must be visited to reverse its `next` link, giving an Ω(n) lower bound and an O(n) upper bound.\n"
            "3. Therefore, the optimal worst-case time complexity in O(1) space is Θ(n).\n\n"
            "Official GATE 2022 CS Key: (A)."
        ),
        "source_reference": "GATE CSE 2022, Q.15 — IIT Kharagpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2022-cs-q16",
        "topic_slug": "hashing",
        "subtopic": "Dual Simple Uniform Hash Functions Expected Load",
        "paper_set": "CS",
        "question_number": 16,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "Suppose we are given n keys, m hash table slots, and two simple uniform hash functions h1 and h2. "
            "Further suppose our hashing scheme uses h1 for the odd keys and h2 for the even keys. "
            "What is the expected number of keys in a slot?"
        ),
        "options": [
            "m / n",
            "n / m",
            "2n / m",
            "n / (2m)",
        ],
        "correct_answer": 1,
        "detailed_explanation": (
            "Let k_odd be the number of odd keys and k_even be the number of even keys (k_odd + k_even = n).\n"
            "Since both h1 and h2 satisfy simple uniform hashing into m slots:\n"
            "- Each odd key hashes into any given slot with probability 1 / m.\n"
            "- Each even key hashes into any given slot with probability 1 / m.\n"
            "By linearity of expectation, E[keys in slot j] = (k_odd + k_even) * (1 / m) = n / m.\n\n"
            "Official GATE 2022 CS Key: (B)."
        ),
        "source_reference": "GATE CSE 2022, Q.16 — IIT Kharagpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2022-cs-q21",
        "topic_slug": "arrays",
        "subtopic": "Pointer Assignment & Array Element Arithmetic in C",
        "paper_set": "CS",
        "question_number": 21,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "What is printed by the following ANSI C program?\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "int main(int argc, char *argv[]) {\n"
            "    int x = 1, z[2] = {10, 11};\n"
            "    int *p = NULL;\n"
            "    p = &x;\n"
            "    *p = 10;\n"
            "    p = &z[1];\n"
            "    *(&z[0] + 1) += 3;\n"
            "    printf(\"%d, %d, %d\\n\", x, z[0], z[1]);\n"
            "    return 0;\n"
            "}\n"
            "```"
        ),
        "options": [
            "1, 10, 11",
            "1, 10, 14",
            "10, 14, 11",
            "10, 10, 14",
        ],
        "correct_answer": 3,
        "detailed_explanation": (
            "1. `p = &x; *p = 10;` sets `x = 10`.\n"
            "2. `p = &z[1];` updates pointer `p` without modifying any array value.\n"
            "3. `&z[0] + 1` points to `&z[1]`, so `*(&z[0] + 1) += 3;` increments `z[1]` from 11 to 14; `z[0]` stays 10.\n"
            "4. `printf` outputs `10, 10, 14`.\n\n"
            "Official GATE 2022 CS Key: (D)."
        ),
        "source_reference": "GATE CSE 2022, Q.21 — IIT Kharagpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2022-cs-q28",
        "topic_slug": "bst",
        "subtopic": "Complete Binary Tree BST Stored in 0-Indexed Array",
        "paper_set": "CS",
        "question_number": 28,
        "question_type": "NAT",
        "marks": 1,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "Suppose a binary search tree with 1000 distinct elements is also a complete binary tree. "
            "The tree is stored using the array representation of binary heap trees. Assuming that the "
            "array indices start with 0, the 3rd largest element of the tree is stored at index ______."
        ),
        "options": None,
        "correct_answer": {"min": 509, "max": 509},
        "detailed_explanation": (
            "With N = 1000 nodes (indices 0..999), left child = 2i + 1 and right child = 2i + 2:\n"
            "1. 1st largest (maximum) is obtained by moving right from root 0: 0 -> 2 -> 6 -> 14 -> 30 -> 62 -> 126 -> 254 -> 510 "
            "(since 2*510 + 1 = 1021 > 999, index 510 is a leaf).\n"
            "2. 2nd largest is the inorder predecessor of 510: since 510 has no left child, its predecessor is its parent floor((510 - 1)/2) = 254.\n"
            "3. 3rd largest is the inorder predecessor of 254: go to its left child 2*254 + 1 = 509, then rightmost from 509; "
            "since 2*509 + 2 = 1020 > 999, 509 has no right child, so index 509 holds the 3rd largest element.\n\n"
            "Official GATE 2022 CS Key: 509."
        ),
        "source_reference": "GATE CSE 2022, Q.28 — IIT Kharagpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2022-cs-q43",
        "topic_slug": "arrays",
        "subtopic": "Multidimensional 3D Array Traversal in C",
        "paper_set": "CS",
        "question_number": 43,
        "question_type": "MCQ",
        "marks": 2,
        "negative_mark": 0.66,
        "difficulty": "Easy",
        "statement": (
            "What is printed by the following ANSI C program?\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "int main(int argc, char *argv[]) {\n"
            "    int a[3][3][3] = {\n"
            "        {1, 2, 3, 4, 5, 6, 7, 8, 9},\n"
            "        {10, 11, 12, 13, 14, 15, 16, 17, 18},\n"
            "        {19, 20, 21, 22, 23, 24, 25, 26, 27}\n"
            "    };\n"
            "    int i = 0, j = 0, k = 0;\n"
            "    for (i = 0; i < 3; i++) {\n"
            "        for (k = 0; k < 3; k++)\n"
            "            printf(\"%d \", a[i][j][k]);\n"
            "        printf(\"\\n\");\n"
            "    }\n"
            "    return 0;\n"
            "}\n"
            "```"
        ),
        "options": [
            "1 2 3 / 10 11 12 / 19 20 21 (each row on a new line)",
            "1 4 7 / 10 13 16 / 19 22 25 (each row on a new line)",
            "1 2 3 4 5 6 7 8 9",
            "1 2 3 / 13 14 15 / 25 26 27 (each row on a new line)",
        ],
        "correct_answer": 0,
        "detailed_explanation": (
            "1. In C row-major layout, plane `i = 0` contains rows `{1,2,3}`, `{4,5,6}`, `{7,8,9}`; "
            "plane `i = 1` starts with `{10,11,12}`; plane `i = 2` starts with `{19,20,21}`.\n"
            "2. The loop variable `j` is initialized to 0 and never incremented.\n"
            "3. Thus `a[i][0][k]` for i = 0, 1, 2 and k = 0, 1, 2 prints:\n"
            "   `1 2 3`\n"
            "   `10 11 12`\n"
            "   `19 20 21`\n\n"
            "Official GATE 2022 CS Key: (A)."
        ),
        "source_reference": "GATE CSE 2022, Q.43 — IIT Kharagpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2022-cs-q44",
        "topic_slug": "pseudocode-and-output-tracing",
        "subtopic": "Bitwise Operators & ASCII Arithmetic in C",
        "paper_set": "CS",
        "question_number": 44,
        "question_type": "MCQ",
        "marks": 2,
        "negative_mark": 0.66,
        "difficulty": "Medium",
        "statement": (
            "What is printed by the following ANSI C program? "
            "(ASCII values: 'A'=65, 'a'=97, 'P'=80, 'x'=120, '*'=42, '+'=43, '-'=45)\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "int main(int argc, char *argv[]) {\n"
            "    char a = 'P';\n"
            "    char b = 'x';\n"
            "    char c = (a & b) + '*';\n"
            "    char d = (a | b) - '-';\n"
            "    char e = (a ^ b) + '+';\n"
            "    printf(\"%c %c %c\\n\", c, d, e);\n"
            "    return 0;\n"
            "}\n"
            "```"
        ),
        "options": [
            "z K S",
            "122 75 83",
            "* - +",
            "P x +",
        ],
        "correct_answer": 0,
        "detailed_explanation": (
            "1. `'P' = 80 = 01010000_2` and `'x' = 120 = 01111000_2`.\n"
            "2. `c = (a & b) + '*'` = `(01010000_2) + 42` = `80 + 42 = 122` -> ASCII `'z'`.\n"
            "3. `d = (a | b) - '-'` = `(01111000_2) - 45` = `120 - 45 = 75` -> ASCII `'K'` (65 + 10).\n"
            "4. `e = (a ^ b) + '+'` = `(00101000_2) + 43` = `40 + 43 = 83` -> ASCII `'S'` (65 + 18).\n"
            "5. `%c %c %c` prints `z K S`.\n\n"
            "Official GATE 2022 CS Key: (A)."
        ),
        "source_reference": "GATE CSE 2022, Q.44 — IIT Kharagpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2022-cs-q51",
        "topic_slug": "pseudocode-and-output-tracing",
        "subtopic": "Binary Recurrence Relation Identities",
        "paper_set": "CS",
        "question_number": 51,
        "question_type": "MSQ",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Hard",
        "statement": (
            "Consider the following recurrence:\n"
            "  f(1) = 1\n"
            "  f(2n) = 2*f(n) - 1, for n >= 1\n"
            "  f(2n + 1) = 2*f(n) + 1, for n >= 1\n\n"
            "Which of the following statements is/are TRUE?"
        ),
        "options": [
            "f(2^n - 1) = 2^n - 1",
            "f(2^n) = 1",
            "f(5 * 2^n) = 2^(n+1) + 1",
            "f(2^n + 1) = 2^n + 1",
        ],
        "correct_answer": [0, 1, 2],
        "detailed_explanation": (
            "- (B) `f(2^n) = 1`: By induction, f(1)=1 and f(2^{n}) = 2*f(2^{n-1}) - 1 = 2(1) - 1 = 1 -> TRUE.\n"
            "- (A) `f(2^n - 1) = 2^n - 1`: f(1)=1, f(3)=2f(1)+1=3, and f(2^{n}-1)=f(2(2^{n-1}-1)+1)=2(2^{n-1}-1)+1 = 2^n - 1 -> TRUE.\n"
            "- (C) `f(5 * 2^n) = 2^{n+1} + 1`: f(5) = f(2*2 + 1) = 2f(2)+1 = 3 = 2^1+1, and each doubling gives "
            "2(2^n + 1) - 1 = 2^{n+1} + 1 -> TRUE.\n"
            "- (D) False: For n = 2, f(2^2 + 1) = f(5) = 3 != 5.\n\n"
            "Official GATE 2022 CS Key: (A), (B), (C)."
        ),
        "source_reference": "GATE CSE 2022, Q.51 — IIT Kharagpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2022-cs-q62",
        "topic_slug": "queue",
        "subtopic": "Queue Reversal via Two Queues Without Extra Storage",
        "paper_set": "CS",
        "question_number": 62,
        "question_type": "NAT",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "Consider the queues Q1 containing four elements [1, 2, 3, 4] (1 at front, 4 at rear) and "
            "Q2 containing none (empty) as the Initial State. The only operations allowed on these two "
            "queues are Enqueue(Q, element) and Dequeue(Q).\n\n"
            "The minimum number of Enqueue operations on Q1 required to place the elements of Q1 in Q2 "
            "in reverse order [4, 3, 2, 1] (Final State, with Q1 empty) without using any additional storage "
            "is ______."
        ),
        "options": None,
        "correct_answer": {"min": 0, "max": 0},
        "detailed_explanation": (
            "We can insert each element dequeued from Q1 to the front of Q2 by rotating existing elements inside Q2:\n"
            "1. Dequeue 1 from Q1, Enqueue into Q2 -> Q2 = [1].\n"
            "2. Dequeue 2 from Q1, Enqueue into Q2 ([1, 2]), rotate Q2 once (Dequeue(Q2) + Enqueue(Q2)) -> Q2 = [2, 1].\n"
            "3. Dequeue 3 from Q1, Enqueue into Q2 ([2, 1, 3]), rotate Q2 twice -> Q2 = [3, 2, 1].\n"
            "4. Dequeue 4 from Q1, Enqueue into Q2 ([3, 2, 1, 4]), rotate Q2 three times -> Q2 = [4, 3, 2, 1], Q1 = [].\n\n"
            "No element is ever re-enqueued back into Q1, so the minimum number of Enqueue operations on Q1 is 0.\n\n"
            "Official GATE 2022 CS Key: 0."
        ),
        "source_reference": "GATE CSE 2022, Q.62 — IIT Kharagpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
]


def import_gate_2022_cse_ds_pyqs(apps_registry=None, only_if_subject_exists=False):
    """
    Idempotently imports all verified GATE CSE 2022 Programming & Data Structures PYQs
    under Programming and Data Structures without duplicating existing questions.
    """
    return import_cs_ds_pyqs(
        questions=GATE_2022_CS_DS_QUESTIONS,
        pyq_year=2022,
        extra_topics=GATE_2022_EXTRA_TOPICS_SPEC,
        apps_registry=apps_registry,
        only_if_subject_exists=only_if_subject_exists,
    )
