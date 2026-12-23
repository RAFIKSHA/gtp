"""
Verified GATE CSE 2021 Programming & Data Structures PYQs (CS-1 & CS-2).
Statements, options, marks, and official answer keys verified against IIT Bombay
GATE 2021 CS-1 & CS-2 master question papers and final official answer keys.
"""

from apps.questions.importers.common import import_cs_ds_pyqs
from apps.questions.importers.gate_2023_ds import GATE_2023_EXTRA_TOPICS_SPEC


GATE_2021_CS_DS_QUESTIONS = [
    # ---------------- SET 1 (CS-1) ----------------
    {
        "external_key": "gate-2021-cs1-q2",
        "topic_slug": "searching",
        "subtopic": "Simultaneous Minimum & Maximum Comparisons",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 2,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "Let P be an array containing n integers. Let t be the lowest upper bound on the number of "
            "comparisons of the array elements, required to find the minimum and maximum values in an "
            "arbitrary array of n elements. Which one of the following choices is correct?"
        ),
        "options": [
            "t > 2n - 2",
            "t > 3*ceil(n/2) and t <= 2n - 2",
            "t > n and t <= 3*ceil(n/2)",
            "t > ceil(log2(n)) and t <= n",
        ],
        "correct_answer": 2,
        "detailed_explanation": (
            "Using the pairwise comparison (tournament) method:\n"
            "1. Compare elements in pairs and then compare the pair-winners with current max and pair-losers with current min.\n"
            "2. This takes 3 * floor(n / 2) comparisons (or 3 * ceil(n / 2) - 2 in general), which is strictly > n for n >= 3 "
            "and at most 3 * ceil(n / 2).\n"
            "3. Naive linear scans take 2n - 2 comparisons, so the lowest upper bound satisfies n < t <= 3 * ceil(n / 2).\n\n"
            "Official GATE 2021 CS-1 Key: (C)."
        ),
        "source_reference": "GATE CSE 2021 Set 1 (CS-1), Q.2 — IIT Bombay Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2021-cs1-q10",
        "topic_slug": "bst",
        "subtopic": "Constant-Time Witness Smaller Than BST Maximum",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 10,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "A binary search tree T contains n distinct elements. What is the time complexity of picking "
            "an element in T that is smaller than the maximum element in T?"
        ),
        "options": [
            "Θ(n log n)",
            "Θ(n)",
            "Θ(log n)",
            "Θ(1)",
        ],
        "correct_answer": 3,
        "detailed_explanation": (
            "1. We only need ANY element strictly smaller than max(T), not the maximum element itself.\n"
            "2. Inspect the root r of T (assuming n >= 2):\n"
            "   - If r has a non-empty right subtree, then max(T) lies in r->right, so r itself is smaller than max(T).\n"
            "   - If r->right is NULL, then r IS max(T), and r->left must exist, so r->left is strictly smaller than max(T).\n"
            "3. Checking r->right and returning either r or r->left takes Θ(1) time.\n\n"
            "Official GATE 2021 CS-1 Key: (D)."
        ),
        "source_reference": "GATE CSE 2021 Set 1 (CS-1), Q.10 — IIT Bombay Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2021-cs1-q14",
        "topic_slug": "binary-trees",
        "subtopic": "Activation Tree Preorder Calls & Postorder Returns",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 14,
        "question_type": "MSQ",
        "marks": 1,
        "negative_mark": 0.0,
        "difficulty": "Easy",
        "statement": (
            "Consider the following statements:\n\n"
            "S1: The sequence of procedure calls corresponds to a preorder traversal of the activation tree.\n"
            "S2: The sequence of procedure returns corresponds to a postorder traversal of the activation tree.\n\n"
            "Which one of the following options is/are correct?"
        ),
        "options": [
            "S1 is true",
            "S1 is false",
            "S2 is true",
            "S2 is false",
        ],
        "correct_answer": [0, 2],
        "detailed_explanation": (
            "1. S1 is true: Every parent activation is entered (called) before any of its child activations are called, "
            "and children execute left-to-right — matching a preorder traversal of the activation tree.\n"
            "2. S2 is true: Every parent activation returns only after all of its child activations complete and return "
            "— matching a postorder traversal of the activation tree.\n\n"
            "Official GATE 2021 CS-1 Key: (A), (C)."
        ),
        "source_reference": "GATE CSE 2021 Set 1 (CS-1), Q.14 — IIT Bombay Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2021-cs1-q21",
        "topic_slug": "stack",
        "subtopic": "Stack and Queue Sequence Evaluation",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 21,
        "question_type": "NAT",
        "marks": 1,
        "negative_mark": 0.0,
        "difficulty": "Easy",
        "statement": (
            "Consider the following sequence of operations on an empty stack:\n"
            "  push(54); push(52); pop(); push(55); push(62); s = pop();\n\n"
            "Consider the following sequence of operations on an empty queue:\n"
            "  enqueue(21); enqueue(24); dequeue(); enqueue(28); enqueue(32); q = dequeue();\n\n"
            "The value of s + q is ______."
        ),
        "options": None,
        "correct_answer": {"min": 86, "max": 86},
        "detailed_explanation": (
            "1. Stack (LIFO): push(54) -> [54]; push(52) -> [54, 52]; pop() removes 52 -> [54]; "
            "push(55), push(62) -> [54, 55, 62]; s = pop() -> s = 62.\n"
            "2. Queue (FIFO): enqueue(21) -> [21]; enqueue(24) -> [21, 24]; dequeue() removes 21 -> [24]; "
            "enqueue(28), enqueue(32) -> [24, 28, 32]; q = dequeue() -> q = 24.\n"
            "3. Therefore, s + q = 62 + 24 = 86.\n\n"
            "Official GATE 2021 CS-1 Key: 86."
        ),
        "source_reference": "GATE CSE 2021 Set 1 (CS-1), Q.21 — IIT Bombay Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2021-cs1-q37",
        "topic_slug": "pseudocode-and-output-tracing",
        "subtopic": "Logical Short-Circuiting & Post-Increment in C",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 37,
        "question_type": "MCQ",
        "marks": 2,
        "negative_mark": 0.66,
        "difficulty": "Medium",
        "statement": (
            "Consider the following ANSI C program:\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "int main() {\n"
            "    int i, j, count;\n"
            "    count = 0;\n"
            "    i = 0;\n"
            "    for (j = -3; j <= 3; j++) {\n"
            "        if ((j >= 0) && (i++))\n"
            "            count = count + j;\n"
            "    }\n"
            "    count = count + i;\n"
            "    printf(\"%d\", count);\n"
            "    return 0;\n"
            "}\n"
            "```\n\n"
            "Which one of the following options is correct?"
        ),
        "options": [
            "The program will not compile successfully",
            "The program will compile successfully and output 10 when executed",
            "The program will compile successfully and output 8 when executed",
            "The program will compile successfully and output 13 when executed",
        ],
        "correct_answer": 1,
        "detailed_explanation": (
            "1. For j = -3, -2, -1: `(j >= 0)` is false, so short-circuit `&&` does NOT evaluate `i++` (i stays 0, count stays 0).\n"
            "2. For j = 0: `(j >= 0)` is true, `(i++)` evaluates to old value `0` (false), then i becomes 1; count stays 0.\n"
            "3. For j = 1: `(i++)` evaluates to `1` (true), i becomes 2, count = 0 + 1 = 1.\n"
            "4. For j = 2: `(i++)` evaluates to `2` (true), i becomes 3, count = 1 + 2 = 3.\n"
            "5. For j = 3: `(i++)` evaluates to `3` (true), i becomes 4, count = 3 + 3 = 6.\n"
            "6. After the loop: `count = count + i = 6 + 4 = 10`.\n\n"
            "Official GATE 2021 CS-1 Key: (B)."
        ),
        "source_reference": "GATE CSE 2021 Set 1 (CS-1), Q.37 — IIT Bombay Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2021-cs1-q41",
        "topic_slug": "graph-traversals",
        "subtopic": "DFS Tree & Articulation Points",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 41,
        "question_type": "MSQ",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "An articulation point in a connected graph is a vertex such that removing the vertex and "
            "its incident edges disconnects the graph into two or more connected components.\n\n"
            "Let T be a DFS tree obtained by doing DFS in a connected undirected graph G. "
            "Which of the following options is/are correct?"
        ),
        "options": [
            "Root of T can never be an articulation point in G",
            "Root of T is an articulation point in G if and only if it has 2 or more children",
            "A leaf of T can be an articulation point in G",
            "If u is an articulation point in G such that x is an ancestor of u in T and y is a descendant of u in T, then all paths from x to y in G must pass through u",
        ],
        "correct_answer": [1],
        "detailed_explanation": (
            "- (A) False: A DFS root with >= 2 children has disconnected subtrees because undirected DFS trees have no cross-edges between subtrees.\n"
            "- (B) True: Removing the root disconnects its subtrees iff it has at least 2 DFS children.\n"
            "- (C) False: Removing a leaf of T still leaves T \\ {leaf} connected as a spanning tree of G \\ {leaf}.\n"
            "- (D) False: A descendant subtree of u may have a back-edge reaching above u (or another branch of u may be the disconnected component while y connects back to x).\n\n"
            "Official GATE 2021 CS-1 Key: (B)."
        ),
        "source_reference": "GATE CSE 2021 Set 1 (CS-1), Q.41 — IIT Bombay Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2021-cs1-q47",
        "topic_slug": "hashing",
        "subtopic": "Dynamic Hashing with On-Demand Binary Trees",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 47,
        "question_type": "MCQ",
        "marks": 2,
        "negative_mark": 0.66,
        "difficulty": "Hard",
        "statement": (
            "Consider a dynamic hashing approach for 4-bit integer keys:\n"
            "1. There is a main hash table of size 4.\n"
            "2. The 2 least significant bits of a key are used to index into the main hash table.\n"
            "3. Initially, the main hash table entries are empty.\n"
            "4. Thereafter, when more keys are hashed into it, to resolve collisions, the set of all keys "
            "corresponding to a main hash table entry is organized as a binary tree that grows on demand.\n"
            "5. First, the 3rd least significant bit is used to divide the keys into left (0) and right (1) subtrees.\n"
            "6. To resolve more collisions, each node of the binary tree is further sub-divided into left (0) and "
            "right (1) subtrees based on the 4th least significant bit.\n"
            "7. A split is done only if it is needed, i.e., only when there is a collision.\n\n"
            "Target state of the hash table:\n"
            "```text\n"
            "00 : (empty)\n"
            "01 : split(3rd LSB) -> Left: 9, Right: split(4th LSB) -> [Left: 5, Right: 13]\n"
            "10 : split(3rd LSB) -> [Left: 10, Right: 6]\n"
            "11 : 7\n"
            "```\n\n"
            "Which of the following sequences of key insertions can cause the above target state of the hash table?"
        ),
        "options": [
            "5, 9, 4, 13, 10, 7",
            "9, 5, 10, 6, 7, 1",
            "10, 9, 6, 7, 5, 13",
            "9, 5, 13, 6, 10, 14",
        ],
        "correct_answer": 2,
        "detailed_explanation": (
            "The target hash table contains keys {5, 6, 7, 9, 10, 13}:\n"
            "- Only Option (C) has the exact key multiset {10, 9, 6, 7, 5, 13} (Options A has 4, B has 1, D has 14).\n"
            "- Verification of Option (C):\n"
            "  - Bucket 00: untouched (empty).\n"
            "  - Bucket 11: receives 7 (0111) directly.\n"
            "  - Bucket 10: receives 10 (1010) and 6 (0110) -> splits on 3rd LSB: Left(0)=10, Right(1)=6.\n"
            "  - Bucket 01: receives 9 (1001) and 5 (0101) -> splits on 3rd LSB: Left(0)=9, Right(1)=5; "
            "then 13 (1101) collides with 5 on Right(1) and splits on 4th LSB: Left(0)=5, Right(1)=13.\n\n"
            "Official GATE 2021 CS-1 Key: (C)."
        ),
        "source_reference": "GATE CSE 2021 Set 1 (CS-1), Q.47 — IIT Bombay Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2021-cs1-q48",
        "topic_slug": "arrays",
        "subtopic": "Horner Polynomial Evaluation on C Arrays",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 48,
        "question_type": "NAT",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Easy",
        "statement": (
            "Consider the following C function:\n\n"
            "```c\n"
            "int SimpleFunction(int Y[], int n, int x) {\n"
            "    int total = Y[0], loopIndex;\n"
            "    for (loopIndex = 1; loopIndex <= n - 1; loopIndex++)\n"
            "        total = x * total + Y[loopIndex];\n"
            "    return total;\n"
            "}\n"
            "```\n\n"
            "Let Z be an array of 10 elements with Z[i] = 1, for all i such that 0 <= i <= 9. "
            "The value returned by SimpleFunction(Z, 10, 2) is ______."
        ),
        "options": None,
        "correct_answer": {"min": 1023, "max": 1023},
        "detailed_explanation": (
            "`SimpleFunction` computes the polynomial sum_{i=0}^{n-1} Y[i] * x^{n-1-i} using Horner's rule.\n"
            "With n = 10, x = 2, and all Z[i] = 1:\n"
            "total = 1 + 2 + 2^2 + ... + 2^9 = 2^{10} - 1 = 1023.\n\n"
            "Official GATE 2021 CS-1 Key: 1023."
        ),
        "source_reference": "GATE CSE 2021 Set 1 (CS-1), Q.48 — IIT Bombay Official Paper & Key",
        "verification_status": "verified",
    },

    # ---------------- SET 2 (CS-2) ----------------
    {
        "external_key": "gate-2021-cs2-q2",
        "topic_slug": "heaps",
        "subtopic": "Finding Maximum in Binary Min-Heap",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 2,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "Let H be a binary min-heap consisting of n elements implemented as an array. What is the "
            "worst-case time complexity of an optimal algorithm to find the maximum element in H?"
        ),
        "options": [
            "Θ(1)",
            "Θ(log n)",
            "Θ(n)",
            "Θ(n log n)",
        ],
        "correct_answer": 2,
        "detailed_explanation": (
            "1. In a binary min-heap, every parent is <= its children, so the maximum element cannot be an internal node "
            "unless it is equal to a leaf; specifically, the maximum must reside among the leaf nodes.\n"
            "2. An n-element binary heap has ceil(n / 2) leaf nodes with no ordering relation among themselves.\n"
            "3. Therefore, in the worst case all ceil(n / 2) leaves must be inspected -> Θ(n) time.\n\n"
            "Official GATE 2021 CS-2 Key: (C)."
        ),
        "source_reference": "GATE CSE 2021 Set 2 (CS-2), Q.2 — IIT Bombay Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2021-cs2-q10",
        "topic_slug": "arrays",
        "subtopic": "2D Array Row-Major Pointer Arithmetic",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 10,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Medium",
        "statement": (
            "Consider the following ANSI C program:\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "int main() {\n"
            "    int arr[4][5];\n"
            "    int i, j;\n"
            "    for (i = 0; i < 4; i++) {\n"
            "        for (j = 0; j < 5; j++) {\n"
            "            arr[i][j] = 10 * i + j;\n"
            "        }\n"
            "    }\n"
            "    printf(\"%d\", *(arr[1] + 9));\n"
            "    return 0;\n"
            "}\n"
            "```\n\n"
            "What is the output of the above program?"
        ),
        "options": [
            "14",
            "20",
            "24",
            "30",
        ],
        "correct_answer": 2,
        "detailed_explanation": (
            "1. C stores 2D arrays contiguously in row-major order (5 integers per row here).\n"
            "2. `arr[1]` decays to `&arr[1][0]` (start of row 1).\n"
            "3. `arr[1] + 9` advances 9 integer positions: 5 elements across row 1 plus 4 elements into row 2, "
            "landing at `&arr[2][4]`.\n"
            "4. Thus `*(arr[1] + 9)` reads `arr[2][4] = 10 * 2 + 4 = 24`.\n\n"
            "Official GATE 2021 CS-2 Key: (C)."
        ),
        "source_reference": "GATE CSE 2021 Set 2 (CS-2), Q.10 — IIT Bombay Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2021-cs2-q23",
        "topic_slug": "pseudocode-and-output-tracing",
        "subtopic": "Recursive Euclidean Subtraction Function",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 23,
        "question_type": "NAT",
        "marks": 1,
        "negative_mark": 0.0,
        "difficulty": "Easy",
        "statement": (
            "Consider the following ANSI C function:\n\n"
            "```c\n"
            "int SomeFunction(int x, int y) {\n"
            "    if ((x == 1) || (y == 1)) return 1;\n"
            "    if (x == y) return x;\n"
            "    if (x > y) return SomeFunction(x - y, y);\n"
            "    if (y > x) return SomeFunction(x, y - x);\n"
            "}\n"
            "```\n\n"
            "The value returned by SomeFunction(15, 255) is ______."
        ),
        "options": None,
        "correct_answer": {"min": 15, "max": 15},
        "detailed_explanation": (
            "`SomeFunction(x, y)` computes gcd(x, y) by repeated subtraction:\n"
            "Since 255 = 17 * 15, `SomeFunction(15, 255)` repeatedly subtracts 15 from the second argument: "
            "(15, 240) -> (15, 225) -> ... -> (15, 15).\n"
            "At x == y == 15, it returns 15.\n\n"
            "Official GATE 2021 CS-2 Key: 15."
        ),
        "source_reference": "GATE CSE 2021 Set 2 (CS-2), Q.23 — IIT Bombay Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2021-cs2-q35",
        "topic_slug": "linked-lists",
        "subtopic": "Dynamic Allocation & Uninitialized Tail Next Pointer",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 35,
        "question_type": "MCQ",
        "marks": 2,
        "negative_mark": 0.66,
        "difficulty": "Medium",
        "statement": (
            "Consider the following ANSI C program:\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "#include <stdlib.h>\n"
            "struct Node {\n"
            "    int value;\n"
            "    struct Node *next;\n"
            "};\n"
            "int main() {\n"
            "    struct Node *boxE, *head, *boxN;\n"
            "    int index = 0;\n"
            "    boxE = head = (struct Node *) malloc(sizeof(struct Node));\n"
            "    head->value = index;\n"
            "    for (index = 1; index <= 3; index++) {\n"
            "        boxN = (struct Node *) malloc(sizeof(struct Node));\n"
            "        boxE->next = boxN;\n"
            "        boxN->value = index;\n"
            "        boxE = boxN;\n"
            "    }\n"
            "    for (index = 0; index <= 3; index++) {\n"
            "        printf(\"Value at index %d is %d\\n\", index, head->value);\n"
            "        head = head->next;\n"
            "        printf(\"Value at index %d is %d\\n\", index + 1, head->value);\n"
            "    }\n"
            "}\n"
            "```\n\n"
            "Which one of the following statements below is correct about the program?"
        ),
        "options": [
            "Upon execution, the program creates a linked-list of five nodes",
            "Upon execution, the program goes into an infinite loop",
            "It has a missing return which will be reported as an error by the compiler",
            "It dereferences an uninitialized pointer that may result in a run-time error",
        ],
        "correct_answer": 3,
        "detailed_explanation": (
            "1. The first loop creates 4 nodes (values 0, 1, 2, 3), leaving the last node's `next` field uninitialized.\n"
            "2. The second loop advances `head = head->next` on every iteration (index = 0, 1, 2, 3) and prints twice.\n"
            "3. By index = 3, `head` moves from node 3 onto the uninitialized `next` pointer of the last node and then "
            "executes `head->value`, dereferencing an uninitialized pointer and causing undefined behavior / runtime error.\n\n"
            "Official GATE 2021 CS-2 Key: (D)."
        ),
        "source_reference": "GATE CSE 2021 Set 2 (CS-2), Q.35 — IIT Bombay Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2021-cs2-q49",
        "topic_slug": "pseudocode-and-output-tracing",
        "subtopic": "Branching Recursion Tracing in C",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 49,
        "question_type": "NAT",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "Consider the following ANSI C program:\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "int foo(int x, int y, int q) {\n"
            "    if ((x <= 0) && (y <= 0)) return q;\n"
            "    if (x <= 0) return foo(x, y - q, q);\n"
            "    if (y <= 0) return foo(x - q, y, q);\n"
            "    return foo(x, y - q, q) + foo(x - q, y, q);\n"
            "}\n"
            "int main() {\n"
            "    int r = foo(15, 15, 10);\n"
            "    printf(\"%d\", r);\n"
            "    return 0;\n"
            "}\n"
            "```\n\n"
            "The output of the program upon execution is ______."
        ),
        "options": None,
        "correct_answer": {"min": 60, "max": 60},
        "detailed_explanation": (
            "Evaluating `foo(x, y, 10)` bottom-up:\n"
            "- Base cases (x <= 0 and y <= 0): `foo(-5, -5, 10) = 10`.\n"
            "- Single positive coordinate: `foo(5, -5, 10) = foo(-5, -5, 10) = 10`, and symmetrically `foo(-5, 5, 10) = 10`.\n"
            "- `foo(5, 5, 10) = foo(5, -5, 10) + foo(-5, 5, 10) = 10 + 10 = 20`.\n"
            "- `foo(15, -5, 10) = foo(5, -5, 10) = 10`, and `foo(-5, 15, 10) = 10`.\n"
            "- `foo(15, 5, 10) = foo(15, -5, 10) + foo(5, 5, 10) = 10 + 20 = 30`, and symmetrically `foo(5, 15, 10) = 30`.\n"
            "- `foo(15, 15, 10) = foo(15, 5, 10) + foo(5, 15, 10) = 30 + 30 = 60`.\n\n"
            "Official GATE 2021 CS-2 Key: 60."
        ),
        "source_reference": "GATE CSE 2021 Set 2 (CS-2), Q.49 — IIT Bombay Official Paper & Key",
        "verification_status": "verified",
    },
]


def import_gate_2021_cse_ds_pyqs(apps_registry=None, only_if_subject_exists=False):
    """
    Idempotently imports all verified GATE CSE 2021 Programming & Data Structures PYQs
    under Programming and Data Structures without duplicating existing questions.
    """
    return import_cs_ds_pyqs(
        questions=GATE_2021_CS_DS_QUESTIONS,
        pyq_year=2021,
        extra_topics=GATE_2023_EXTRA_TOPICS_SPEC,
        apps_registry=apps_registry,
        only_if_subject_exists=only_if_subject_exists,
    )
