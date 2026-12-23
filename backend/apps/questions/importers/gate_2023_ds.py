"""
Verified GATE CSE 2023 Programming & Data Structures PYQs (IIT Kanpur Official Paper).
Statements, options, marks, and official answer keys verified against IIT Kanpur
GATE 2023 CS master question paper and final official answer key.
"""

from apps.questions.importers.common import import_cs_ds_pyqs


GATE_2023_EXTRA_TOPICS_SPEC = [
    {
        "slug": "binary-trees",
        "name": "Binary Trees",
        "order_index": 22,
        "summary": "Binary tree traversals, recursive subtree computations, node properties, and structural invariants.",
    },
]


GATE_2023_CS_DS_QUESTIONS = [
    {
        "external_key": "gate-2023-cs-q12",
        "topic_slug": "heaps",
        "subtopic": "Max-Heap Array Representation",
        "paper_set": "CS",
        "question_number": 12,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "Which one of the following sequences when stored in an array at locations "
            "A[1], ..., A[10] forms a max-heap?"
        ),
        "options": [
            "23, 17, 10, 6, 13, 14, 1, 5, 7, 12",
            "23, 17, 14, 7, 13, 10, 1, 5, 6, 12",
            "23, 17, 14, 6, 13, 10, 1, 5, 7, 15",
            "23, 14, 17, 1, 10, 13, 16, 12, 7, 5",
        ],
        "correct_answer": 1,
        "detailed_explanation": (
            "In a 1-indexed binary max-heap, every parent A[i] must satisfy A[i] >= A[2i] and A[i] >= A[2i + 1].\n\n"
            "- Checking Option (B): [23, 17, 14, 7, 13, 10, 1, 5, 6, 12]\n"
            "  - i=1 (23): children A[2]=17, A[3]=14 (valid)\n"
            "  - i=2 (17): children A[4]=7, A[5]=13 (valid)\n"
            "  - i=3 (14): children A[6]=10, A[7]=1 (valid)\n"
            "  - i=4 (7): children A[8]=5, A[9]=6 (valid)\n"
            "  - i=5 (13): child A[10]=12 (valid)\n"
            "- Option (A) violates max-heap at i=3 (A[3]=10 < A[6]=14) and i=4 (A[4]=6 < A[9]=7).\n"
            "- Option (C) violates max-heap at i=4 (A[4]=6 < A[9]=7) and i=5 (A[5]=13 < A[10]=15).\n"
            "- Option (D) violates max-heap at i=4 (A[4]=1 < A[8]=12 and A[4]=1 < A[9]=7).\n\n"
            "Official GATE 2023 CS Key: (B)."
        ),
        "source_reference": "GATE CSE 2023, Q.12 — IIT Kanpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2023-cs-q13",
        "topic_slug": "linked-lists",
        "subtopic": "Singly vs Doubly Linked List Node Deletion",
        "paper_set": "CS",
        "question_number": 13,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "Let SLLdel be a function that deletes a node in a singly-linked list given a pointer "
            "to the node and a pointer to the head of the list. Similarly, let DLLdel be another "
            "function that deletes a node in a doubly-linked list given a pointer to the node and "
            "a pointer to the head of the list.\n\n"
            "Let n denote the number of nodes in each of the linked lists. Which one of the following "
            "choices is TRUE about the worst-case time complexity of SLLdel and DLLdel?"
        ),
        "options": [
            "SLLdel is O(1) and DLLdel is O(n)",
            "Both SLLdel and DLLdel are O(log n)",
            "Both SLLdel and DLLdel are O(1)",
            "SLLdel is O(n) and DLLdel is O(1)",
        ],
        "correct_answer": 3,
        "detailed_explanation": (
            "1. SLLdel (Singly-Linked List): Given only a pointer to the target node (which could be the last node) "
            "and the head pointer, we cannot overwrite-from-next on the tail node and must locate its predecessor "
            "by traversing from head. In the worst case this traverses n - 1 nodes -> O(n).\n"
            "2. DLLdel (Doubly-Linked List): Each node stores a `prev` pointer in addition to `next`, so the predecessor "
            "is accessed directly in O(1) time and pointers are relinked in constant time -> O(1).\n\n"
            "Official GATE 2023 CS Key: (D)."
        ),
        "source_reference": "GATE CSE 2023, Q.13 — IIT Kanpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2023-cs-q29",
        "topic_slug": "time-complexity",
        "subtopic": "Asymptotic Growth Relations (O, Ω, o, Θ)",
        "paper_set": "CS",
        "question_number": 29,
        "question_type": "MSQ",
        "marks": 1,
        "negative_mark": 0.0,
        "difficulty": "Easy",
        "statement": (
            "Let f and g be functions of natural numbers given by f(n) = n and g(n) = n^2. "
            "Which of the following statements is/are TRUE?"
        ),
        "options": [
            "f ∈ O(g)",
            "f ∈ Ω(g)",
            "f ∈ o(g)",
            "f ∈ Θ(g)",
        ],
        "correct_answer": [0, 2],
        "detailed_explanation": (
            "Evaluating the limit lim_{n -> infinity} f(n) / g(n) = lim_{n -> infinity} (n / n^2) = lim (1 / n) = 0:\n"
            "- (A) f ∈ O(g): True, since n <= 1 * n^2 for all n >= 1.\n"
            "- (B) f ∈ Ω(g): False, since n does not grow asymptotically as fast as n^2.\n"
            "- (C) f ∈ o(g): True, since lim_{n -> infinity} f(n) / g(n) = 0.\n"
            "- (D) f ∈ Θ(g): False, since f ∉ Ω(g).\n\n"
            "Official GATE 2023 CS Key: (A), (C)."
        ),
        "source_reference": "GATE CSE 2023, Q.29 — IIT Kanpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2023-cs-q35",
        "topic_slug": "pseudocode-and-output-tracing",
        "subtopic": "Static Local Variables in C",
        "paper_set": "CS",
        "question_number": 35,
        "question_type": "NAT",
        "marks": 1,
        "negative_mark": 0.0,
        "difficulty": "Easy",
        "statement": (
            "The integer value printed by the ANSI-C program given below is ______.\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "int funcp() {\n"
            "    static int x = 1;\n"
            "    x++;\n"
            "    return x;\n"
            "}\n"
            "int main() {\n"
            "    int x, y;\n"
            "    x = funcp();\n"
            "    y = funcp() + x;\n"
            "    printf(\"%d\\n\", (x + y));\n"
            "    return 0;\n"
            "}\n"
            "```"
        ),
        "options": None,
        "correct_answer": {"min": 7, "max": 7},
        "detailed_explanation": (
            "1. In `funcp()`, `static int x = 1` is initialized only once and persists across calls; it is distinct from `main`'s local `x`.\n"
            "2. First call `x = funcp()`: static `x` becomes 2 and `funcp()` returns 2, so `main`'s `x = 2`.\n"
            "3. Second call `y = funcp() + x`: static `x` increments from 2 to 3 and `funcp()` returns 3. Thus `y = 3 + 2 = 5`.\n"
            "4. `printf` prints `x + y = 2 + 5 = 7`.\n\n"
            "Official GATE 2023 CS Key: 7."
        ),
        "source_reference": "GATE CSE 2023, Q.35 — IIT Kanpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2023-cs-q36",
        "topic_slug": "pseudocode-and-output-tracing",
        "subtopic": "Recursion & Activation Tree Tracing",
        "paper_set": "CS",
        "question_number": 36,
        "question_type": "MCQ",
        "marks": 2,
        "negative_mark": 0.66,
        "difficulty": "Medium",
        "statement": (
            "Consider the following C program:\n\n"
            "```c\n"
            "int main() {\n"
            "    f1();\n"
            "    f2(2);\n"
            "    f3();\n"
            "    return(0);\n"
            "}\n"
            "int f1() {\n"
            "    return(1);\n"
            "}\n"
            "int f2(int X) {\n"
            "    f3();\n"
            "    if (X == 1)\n"
            "        return f1();\n"
            "    else\n"
            "        return (X * f2(X - 1));\n"
            "}\n"
            "int f3() {\n"
            "    return(5);\n"
            "}\n"
            "```\n\n"
            "Which one of the following options (represented as parent -> [children left-to-right]) "
            "correctly gives the activation tree corresponding to the `main` function?"
        ),
        "options": [
            "main -> [ f1, f2(2) -> [ f3, f2(1) -> [ f3, f1 ] ], f3 ]",
            "main -> [ f1, f2(2) -> [ f3, f1 ], f3 ]",
            "main -> [ f1 -> [ f2(2) -> [ f3, f2(1) -> [ f3, f1 ] ] ], f3 ]",
            "main -> [ f1, f2(2) -> [ f3, f2(1), f3, f1 ], f3 ]",
        ],
        "correct_answer": 0,
        "detailed_explanation": (
            "In an activation tree, children of a node are ordered left-to-right by call order within that activation:\n"
            "1. `main()` sequentially invokes `f1()`, `f2(2)`, and `f3()` -> three children: `[f1, f2(2), f3]`.\n"
            "2. Inside `f2(2)`, `f3()` runs first, and since `X == 2 != 1`, the `else` branch calls `f2(1)` -> `[f3, f2(1)]`.\n"
            "3. Inside `f2(1)`, `f3()` runs first, and since `X == 1`, the `if` branch calls `f1()` -> `[f3, f1]`.\n"
            "4. Neither `f1()` nor `f3()` calls any further functions, so all their invocations are leaves.\n\n"
            "Official GATE 2023 CS Key: (A)."
        ),
        "source_reference": "GATE CSE 2023, Q.36 — IIT Kanpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2023-cs-q46",
        "topic_slug": "heaps",
        "subtopic": "Max-Heap Priority Queue Operations",
        "paper_set": "CS",
        "question_number": 46,
        "question_type": "MCQ",
        "marks": 2,
        "negative_mark": 0.66,
        "difficulty": "Easy",
        "statement": (
            "Let A be a priority queue for maintaining a set of elements. Suppose A is implemented "
            "using a max-heap data structure. The operation EXTRACT-MAX(A) extracts and deletes "
            "the maximum element from A. The operation INSERT(A, key) inserts a new element key in A. "
            "The properties of a max-heap are preserved at the end of each of these operations.\n\n"
            "When A contains n elements, which one of the following statements about the worst-case "
            "running time of these two operations is TRUE?"
        ),
        "options": [
            "Both EXTRACT-MAX(A) and INSERT(A, key) run in O(1)",
            "Both EXTRACT-MAX(A) and INSERT(A, key) run in O(log(n))",
            "EXTRACT-MAX(A) runs in O(1) whereas INSERT(A, key) runs in O(n)",
            "EXTRACT-MAX(A) runs in O(1) whereas INSERT(A, key) runs in O(log(n))",
        ],
        "correct_answer": 1,
        "detailed_explanation": (
            "A binary max-heap on n elements has height floor(log2(n)) = O(log n):\n"
            "1. EXTRACT-MAX(A): Replaces the root with the last leaf and performs `max-heapify` (sift-down) "
            "along at most the height of the heap -> O(log n) worst-case time.\n"
            "2. INSERT(A, key): Appends the key at the end of the heap array and sifts it upward toward the root "
            "along at most one root-to-leaf path -> O(log n) worst-case time.\n\n"
            "Official GATE 2023 CS Key: (B)."
        ),
        "source_reference": "GATE CSE 2023, Q.46 — IIT Kanpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2023-cs-q47",
        "topic_slug": "binary-trees",
        "subtopic": "Post-Order Subtree Sum Traversal in C",
        "paper_set": "CS",
        "question_number": 47,
        "question_type": "MCQ",
        "marks": 2,
        "negative_mark": 0.66,
        "difficulty": "Medium",
        "statement": (
            "Consider the C function `foo` and the binary tree shown below:\n\n"
            "```c\n"
            "typedef struct node {\n"
            "    int val;\n"
            "    struct node *left, *right;\n"
            "} node;\n\n"
            "int foo(node *p) {\n"
            "    int retval;\n"
            "    if (p == NULL) return 0;\n"
            "    else {\n"
            "        retval = p->val + foo(p->left) + foo(p->right);\n"
            "        printf(\"%d \", retval);\n"
            "        return retval;\n"
            "    }\n"
            "}\n"
            "```\n\n"
            "Binary Tree structure (root = 10):\n"
            "```text\n"
            "        10\n"
            "       /  \\\n"
            "      5    11\n"
            "     / \\     \\\n"
            "    3   8    13\n"
            "```\n\n"
            "When `foo` is called with a pointer to the root node of the given binary tree, "
            "what will it print?"
        ),
        "options": [
            "3 8 5 13 11 10",
            "3 5 8 10 11 13",
            "3 8 16 13 24 50",
            "3 16 8 50 24 13",
        ],
        "correct_answer": 2,
        "detailed_explanation": (
            "`foo(p)` recursively computes the sum of values in the subtree rooted at `p` and prints `retval` "
            "in post-order (left child, right child, then node):\n"
            "1. Node 3: 3 + 0 + 0 = 3 -> prints `3`\n"
            "2. Node 8: 8 + 0 + 0 = 8 -> prints `8`\n"
            "3. Node 5: 5 + 3 + 8 = 16 -> prints `16`\n"
            "4. Node 13: 13 + 0 + 0 = 13 -> prints `13`\n"
            "5. Node 11: 11 + 0 + 13 = 24 -> prints `24`\n"
            "6. Root 10: 10 + 16 + 24 = 50 -> prints `50`\n\n"
            "Total printed sequence: `3 8 16 13 24 50`.\n\n"
            "Official GATE 2023 CS Key: (C)."
        ),
        "source_reference": "GATE CSE 2023, Q.47 — IIT Kanpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2023-cs-q54",
        "topic_slug": "time-complexity",
        "subtopic": "Asymptotic Execution Count of Pseudocode Loops",
        "paper_set": "CS",
        "question_number": 54,
        "question_type": "MSQ",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "Consider functions Function_1 and Function_2 expressed in pseudocode as follows:\n\n"
            "```text\n"
            "Function_1:\n"
            "  while n > 1 do\n"
            "      for i = 1 to n do\n"
            "          x = x + 1;\n"
            "      end for\n"
            "      n = floor(n / 2);\n"
            "  end while\n\n"
            "Function_2:\n"
            "  for i = 1 to 100 * n do\n"
            "      x = x + 1;\n"
            "  end for\n"
            "```\n\n"
            "Let f1(n) and f2(n) denote the number of times the statement \"x = x + 1\" is executed "
            "in Function_1 and Function_2, respectively. Which of the following statements is/are TRUE?"
        ),
        "options": [
            "f1(n) ∈ Θ(f2(n))",
            "f1(n) ∈ o(f2(n))",
            "f1(n) ∈ ω(f2(n))",
            "f1(n) ∈ O(n)",
        ],
        "correct_answer": [0, 3],
        "detailed_explanation": (
            "1. For Function_1, the inner loop runs n + floor(n/2) + floor(n/4) + ... + 2 times, which is bounded "
            "between n and 2n (for n > 1). Hence f1(n) ∈ Θ(n).\n"
            "2. For Function_2, the loop executes exactly 100n times, so f2(n) ∈ Θ(n).\n"
            "3. Evaluating options:\n"
            "   - (A) f1(n) ∈ Θ(f2(n)): True, because both functions are Θ(n).\n"
            "   - (B) f1(n) ∈ o(f2(n)): False, since f1(n)/f2(n) does not converge to 0.\n"
            "   - (C) f1(n) ∈ ω(f2(n)): False, since f1(n)/f2(n) does not diverge to infinity.\n"
            "   - (D) f1(n) ∈ O(n): True, since f1(n) <= 2n.\n\n"
            "Official GATE 2023 CS Key: (A), (D)."
        ),
        "source_reference": "GATE CSE 2023, Q.54 — IIT Kanpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2023-cs-q56",
        "topic_slug": "graph-traversals",
        "subtopic": "BFS Traversal Orderings on Powerset Graph",
        "paper_set": "CS",
        "question_number": 56,
        "question_type": "NAT",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Hard",
        "statement": (
            "Let U = {1, 2, 3}. Let 2^U denote the powerset of U. Consider an undirected graph G whose "
            "vertex set is 2^U. For any A, B ∈ 2^U, (A, B) is an edge in G if and only if "
            "(i) A ≠ B, and (ii) either A ⊂ B or B ⊂ A.\n\n"
            "For any vertex A in G, the set of all possible orderings in which the vertices of G can be "
            "visited in a Breadth First Search (BFS) starting from A is denoted by B(A).\n\n"
            "If ∅ denotes the empty set, then the cardinality of B(∅) is ______."
        ),
        "options": None,
        "correct_answer": {"min": 5040, "max": 5040},
        "detailed_explanation": (
            "1. The vertex set 2^U has |2^U| = 2^3 = 8 vertices.\n"
            "2. Since the empty set ∅ is a proper subset of every non-empty set S ∈ 2^U \\ {∅}, there is a direct "
            "edge between ∅ and all other 7 vertices in G.\n"
            "3. Therefore, starting BFS at ∅ places ∅ at level 0 and all 7 remaining vertices at level 1.\n"
            "4. In BFS, level-1 neighbors can be discovered and visited in any permutation: 7! = 5040 valid orderings.\n\n"
            "Official GATE 2023 CS Key: 5040."
        ),
        "source_reference": "GATE CSE 2023, Q.56 — IIT Kanpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2023-cs-q59",
        "topic_slug": "stack",
        "subtopic": "Stack and Queue Sequence Tracing",
        "paper_set": "CS",
        "question_number": 59,
        "question_type": "NAT",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "Consider a sequence a of elements a0 = 1, a1 = 5, a2 = 7, a3 = 8, a4 = 9, and a5 = 2.\n"
            "The following operations are performed on a stack S and a queue Q, both of which are initially empty:\n\n"
            "I: push the elements of a from a0 to a5 in that order into S.\n"
            "II: enqueue the elements of a from a0 to a5 in that order into Q.\n"
            "III: pop an element from S.\n"
            "IV: dequeue an element from Q.\n"
            "V: pop an element from S.\n"
            "VI: dequeue an element from Q.\n"
            "VII: dequeue an element from Q and push the same element into S.\n"
            "VIII: Repeat operation VII three times.\n"
            "IX: pop an element from S.\n"
            "X: pop an element from S.\n\n"
            "The top element of S after executing the above operations is ______."
        ),
        "options": None,
        "correct_answer": {"min": 8, "max": 8},
        "detailed_explanation": (
            "Tracing bottom-to-top for Stack S and front-to-back for Queue Q:\n"
            "- After I: S = [1, 5, 7, 8, 9, 2]\n"
            "- After II: Q = [1, 5, 7, 8, 9, 2]\n"
            "- After III (pop S -> 2) & IV (dequeue Q -> 1): S = [1, 5, 7, 8, 9], Q = [5, 7, 8, 9, 2]\n"
            "- After V (pop S -> 9) & VI (dequeue Q -> 5): S = [1, 5, 7, 8], Q = [7, 8, 9, 2]\n"
            "- After VII (dequeue 7, push 7): S = [1, 5, 7, 8, 7], Q = [8, 9, 2]\n"
            "- After VIII (repeat VII three times -> 8, 9, 2 moved): S = [1, 5, 7, 8, 7, 8, 9, 2], Q = []\n"
            "- After IX (pop S -> 2) & X (pop S -> 9): S = [1, 5, 7, 8, 7, 8]\n"
            "The top element of stack S is 8.\n\n"
            "Official GATE 2023 CS Key: 8."
        ),
        "source_reference": "GATE CSE 2023, Q.59 — IIT Kanpur Official Paper & Final Answer Key",
        "verification_status": "verified",
    },
]


def import_gate_2023_cse_ds_pyqs(apps_registry=None, only_if_subject_exists=False):
    """
    Idempotently imports all verified GATE CSE 2023 Programming & Data Structures PYQs
    under Programming and Data Structures without duplicating existing questions.
    """
    return import_cs_ds_pyqs(
        questions=GATE_2023_CS_DS_QUESTIONS,
        pyq_year=2023,
        extra_topics=GATE_2023_EXTRA_TOPICS_SPEC,
        apps_registry=apps_registry,
        only_if_subject_exists=only_if_subject_exists,
    )
