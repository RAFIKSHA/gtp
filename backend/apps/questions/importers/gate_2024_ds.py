"""
Verified GATE CSE 2024 Programming & Data Structures PYQs (CS-1 Forenoon & CS-2 Afternoon).
Statements, options, marks, and official answer keys verified against IIT/IISc Bengaluru
GATE 2024 CS-1 & CS-2 master papers and official answer keys.
"""

from django.db import transaction


GATE_2024_EXTRA_TOPICS_SPEC = [
    {
        "slug": "b-trees",
        "name": "B-Trees",
        "order_index": 21,
        "summary": "B-Tree and B+ Tree node occupancy invariants, splitting, merging, and height bounds.",
    },
]


GATE_2024_CS_DS_QUESTIONS = [
    # ---------------- SET 1 (CS-1 FORENOON) ----------------
    {
        "external_key": "gate-2024-cs1-q17",
        "topic_slug": "sorting",
        "subtopic": "Sorted Check Algorithm Bounds",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 17,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "Given an integer array of size N, we want to check if the array is sorted "
            "(in either ascending or descending order). An algorithm solves this problem by "
            "making a single pass through the array and comparing each element of the array "
            "only with its adjacent elements. The worst-case time complexity of this algorithm is:"
        ),
        "options": [
            "both O(N) and Ω(N)",
            "O(N) but not Ω(N)",
            "Ω(N) but not O(N)",
            "neither O(N) nor Ω(N)",
        ],
        "correct_answer": 0,
        "detailed_explanation": (
            "1. Upper bound O(N): A single pass compares at most (N - 1) adjacent pairs, so worst-case time is O(N).\n"
            "2. Lower bound Ω(N): On an already-sorted input (or one sorted except the final pair), the algorithm "
            "must examine all (N - 1) pairs, so worst-case time is also Ω(N).\n"
            "3. Therefore, the worst-case time complexity is Θ(N), i.e., both O(N) and Ω(N).\n\n"
            "Official GATE 2024 CS-1 Key: (A)."
        ),
        "source_reference": "GATE CSE 2024 Set 1 (CS-1), Q.17 — IISc Bengaluru Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2024-cs1-q18",
        "topic_slug": "pseudocode-and-output-tracing",
        "subtopic": "While Loop & Integer Division",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 18,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "Consider the following C program:\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "int main() {\n"
            "    int a = 6;\n"
            "    int b = 0;\n"
            "    while (a < 10) {\n"
            "        a = a / 12 + 1;\n"
            "        a += b;\n"
            "    }\n"
            "    printf(\"%d\", a);\n"
            "    return 0;\n"
            "}\n"
            "```\n\n"
            "Which one of the following statements is CORRECT?"
        ),
        "options": [
            "The program prints 9 as output",
            "The program prints 10 as output",
            "The program gets stuck in an infinite loop",
            "The program prints 6 as output",
        ],
        "correct_answer": 2,
        "detailed_explanation": (
            "1. Initially a = 6, b = 0. Since 6 < 10, the while loop starts.\n"
            "2. Integer division a / 12 gives 6 / 12 = 0, so a becomes 0 + 1 = 1, and a += 0 keeps a = 1.\n"
            "3. In every subsequent iteration, 1 < 10 holds and 1 / 12 + 1 = 1, so a remains 1 forever.\n"
            "4. Hence, the program gets stuck in an infinite loop.\n\n"
            "Official GATE 2024 CS-1 Key: (C)."
        ),
        "source_reference": "GATE CSE 2024 Set 1 (CS-1), Q.18 — IISc Bengaluru Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2024-cs1-q19",
        "topic_slug": "pseudocode-and-output-tracing",
        "subtopic": "Recursive Function & Call Stack Unwinding",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 19,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "Consider the following C program:\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "void fX();\n\n"
            "int main() {\n"
            "    fX();\n"
            "    return 0;\n"
            "}\n\n"
            "void fX() {\n"
            "    char a;\n"
            "    if ((a = getchar()) != '\\n')\n"
            "        fX();\n"
            "    if (a != '\\n')\n"
            "        putchar(a);\n"
            "}\n"
            "```\n\n"
            "Assume that the input to the program from the command line is `1234` followed by "
            "a newline character (`\\n`). Which one of the following statements is CORRECT?"
        ),
        "options": [
            "The program will not terminate",
            "The program will terminate with no output",
            "The program will terminate with 4321 as output",
            "The program will terminate with 1234 as output",
        ],
        "correct_answer": 2,
        "detailed_explanation": (
            "Each recursive call stores one input character in its local variable `a` before recursing:\n"
            "- Call 1 reads '1' -> Call 2 reads '2' -> Call 3 reads '3' -> Call 4 reads '4' -> Call 5 reads '\\n'.\n"
            "- Call 5 sees '\\n' and returns without printing.\n"
            "- As recursion unwinds in LIFO order, Calls 4, 3, 2, 1 print '4', '3', '2', '1'.\n"
            "Hence the program terminates with 4321 as output.\n\n"
            "Official GATE 2024 CS-1 Key: (C)."
        ),
        "source_reference": "GATE CSE 2024 Set 1 (CS-1), Q.19 — IISc Bengaluru Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2024-cs1-q21",
        "topic_slug": "b-trees",
        "subtopic": "B+ Tree Minimum Occupancy Rule",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 21,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "In a B+ tree, the requirement of at least half-full (50%) node occupancy is relaxed "
            "for which one of the following cases?"
        ),
        "options": [
            "Only the root node",
            "All leaf nodes",
            "All internal nodes",
            "Only the leftmost leaf node",
        ],
        "correct_answer": 0,
        "detailed_explanation": (
            "In a B+ tree of order p, every non-root internal node and leaf node must remain at least "
            "half-full. Only the root node is exempt from this 50% occupancy constraint (e.g., it may have "
            "just 1 key / 2 children when the tree is small or shrinks).\n\n"
            "Official GATE 2024 CS-1 Key: (A)."
        ),
        "source_reference": "GATE CSE 2024 Set 1 (CS-1), Q.21 — IISc Bengaluru Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2024-cs1-q41",
        "topic_slug": "heaps",
        "subtopic": "Bottom-Up Build Max-Heap",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 41,
        "question_type": "MCQ",
        "marks": 2,
        "negative_mark": 0.66,
        "difficulty": "Medium",
        "statement": (
            "An array `[82, 101, 90, 11, 111, 75, 33, 131, 44, 93]` is heapified. "
            "Which one of the following options represents the first three elements in the heapified array?"
        ),
        "options": [
            "82, 90, 101",
            "82, 11, 93",
            "131, 11, 93",
            "131, 111, 90",
        ],
        "correct_answer": 3,
        "detailed_explanation": (
            "Running bottom-up Max-Heapify from index 4 down to 0 (0-based indexing):\n"
            "- Start: [82, 101, 90, 11, 111, 75, 33, 131, 44, 93]\n"
            "- Heapify idx 4 (111, child 93): no swap\n"
            "- Heapify idx 3 (11, children 131, 44): swap 11 <-> 131 -> [..., 131, ..., 11, ...]\n"
            "- Heapify idx 2 (90, children 75, 33): no swap\n"
            "- Heapify idx 1 (101, children 131, 111): swap 101 <-> 131 (131 bubbles to idx 1, 101 stays at idx 3)\n"
            "- Heapify idx 0 (82, children 131, 90): swap 82 <-> 131, then 82 <-> 111 (at idx 1's child idx 4)\n"
            "First three elements at indices 0, 1, 2 become [131, 111, 90].\n\n"
            "Official GATE 2024 CS-1 Key: (D)."
        ),
        "source_reference": "GATE CSE 2024 Set 1 (CS-1), Q.41 — IISc Bengaluru Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2024-cs1-q43",
        "topic_slug": "heaps",
        "subtopic": "Binary Min-Heap Maximum Element Position",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 43,
        "question_type": "MCQ",
        "marks": 2,
        "negative_mark": 0.66,
        "difficulty": "Medium",
        "statement": (
            "Consider a binary min-heap containing 105 distinct elements. Let k be the index "
            "(in the underlying array, assuming 1-based indexing) of the maximum element stored "
            "in the heap. The number of possible values of k is:"
        ),
        "options": [
            "53",
            "52",
            "27",
            "1",
        ],
        "correct_answer": 0,
        "detailed_explanation": (
            "In a binary min-heap of distinct keys, every internal node has at least one child larger than itself, "
            "so the global maximum must reside at a leaf node.\n"
            "With 1-based indexing and n = 105:\n"
            "- Internal nodes occupy indices 1 .. floor(105 / 2) = 52.\n"
            "- Leaf nodes occupy indices 53 .. 105.\n"
            "- Total leaf positions = 105 - 53 + 1 = 53.\n\n"
            "Official GATE 2024 CS-1 Key: (A) 53."
        ),
        "source_reference": "GATE CSE 2024 Set 1 (CS-1), Q.43 — IISc Bengaluru Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2024-cs1-q48",
        "topic_slug": "pseudocode-and-output-tracing",
        "subtopic": "Loop Recurrence & Growth Analysis",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 48,
        "question_type": "MSQ",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "Consider the following C function definition:\n\n"
            "```c\n"
            "int f(int x, int y) {\n"
            "    for (int i = 0; i < y; i++) {\n"
            "        x = x + x + y;\n"
            "    }\n"
            "    return x;\n"
            "}\n"
            "```\n\n"
            "Which of the following statements is/are TRUE about the above function?"
        ),
        "options": [
            "If the inputs are x = 20, y = 10, then the return value is greater than 2²⁰",
            "If the inputs are x = 20, y = 20, then the return value is greater than 2²⁰",
            "If the inputs are x = 20, y = 10, then the return value is less than 2¹⁰",
            "If the inputs are x = 10, y = 20, then the return value is greater than 2²⁰",
        ],
        "correct_answer": [1, 3],
        "detailed_explanation": (
            "After y iterations of x = 2x + y, the closed-form return value is:\n"
            "f(x, y) = 2^y * x + y * (2^y - 1).\n\n"
            "- For x = 20, y = 10: 2¹⁰ * 20 + 10 * (2¹⁰ - 1) = 30 * 1024 - 10 = 30,710.\n"
            "  30,710 is neither > 2²⁰ (1,048,576) nor < 2¹⁰ (1,024), so (A) and (C) are FALSE.\n"
            "- For x = 20, y = 20: 2²⁰ * 20 + 20 * (2²⁰ - 1) > 2²⁰ -> (B) is TRUE.\n"
            "- For x = 10, y = 20: 2²⁰ * 10 + 20 * (2²⁰ - 1) > 2²⁰ -> (D) is TRUE.\n\n"
            "Official GATE 2024 CS-1 Key: (B), (D)."
        ),
        "source_reference": "GATE CSE 2024 Set 1 (CS-1), Q.48 — IISc Bengaluru Official Paper & Key",
        "verification_status": "verified",
    },
    # ---------------- SET 2 (CS-2 AFTERNOON) ----------------
    {
        "external_key": "gate-2024-cs2-q13",
        "topic_slug": "pseudocode-and-output-tracing",
        "subtopic": "Right-to-Left Function Argument Evaluation",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 13,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "Consider the following C program:\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "int g(int p) { printf(\"%d\", p); return p; }\n"
            "int h(int q) { printf(\"%d\", q); return q; }\n"
            "void f(int x, int y) { g(x); h(y); }\n"
            "int main() {\n"
            "    f(g(10), h(20));\n"
            "}\n"
            "```\n\n"
            "Assume that the parameters to a function are evaluated from right to left. "
            "Which one of the following options is the CORRECT output of the above C program?"
        ),
        "options": [
            "20101020",
            "10202010",
            "20102010",
            "10201020",
        ],
        "correct_answer": 0,
        "detailed_explanation": (
            "1. Arguments in `f(g(10), h(20))` evaluate right to left:\n"
            "   - `h(20)` runs first: prints `20` and returns `20`.\n"
            "   - `g(10)` runs second: prints `10` and returns `10`.\n"
            "2. Now `f(10, 20)` runs:\n"
            "   - `g(x)` -> `g(10)` prints `10`.\n"
            "   - `h(y)` -> `h(20)` prints `20`.\n"
            "Combined stdout output: `20101020`.\n\n"
            "Official GATE 2024 CS-2 Key: (A)."
        ),
        "source_reference": "GATE CSE 2024 Set 2 (CS-2), Q.13 — IISc Bengaluru Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2024-cs2-q33",
        "topic_slug": "arrays",
        "subtopic": "Character Arrays, String Literals & Pointers",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 33,
        "question_type": "MSQ",
        "marks": 1,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "Consider the following C function definition:\n\n"
            "```c\n"
            "int fX(char *a) {\n"
            "    char *b = a;\n"
            "    while (*b)\n"
            "        b++;\n"
            "    return b - a;\n"
            "}\n"
            "```\n\n"
            "Which of the following statement(s) is/are TRUE?"
        ),
        "options": [
            "The function call fX(\"abcd\") will always return a value",
            "Assuming a character array c is declared as char c[] = \"abcd\" in main(), the function call fX(c) will always return a value",
            "The code of the function will not compile",
            "Assuming a character pointer c is declared as char *c = \"abcd\" in main(), the function call fX(c) will always return a value",
        ],
        "correct_answer": [0, 1, 3],
        "detailed_explanation": (
            "fX computes the length of a null-terminated C string without modifying memory through `a` or `b`.\n"
            "- Passing a string literal (`fX(\"abcd\")`), a stack character array (`char c[] = \"abcd\"`), or a pointer "
            "to a string literal (`char *c = \"abcd\"`) all point to valid `'\\0'`-terminated memory and safely return 4.\n"
            "- Pointer subtraction `b - a` within the same array/literal is completely valid C.\n\n"
            "Official GATE 2024 CS-2 Key: (A), (B), (D)."
        ),
        "source_reference": "GATE CSE 2024 Set 2 (CS-2), Q.33 — IISc Bengaluru Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2024-cs2-q35",
        "topic_slug": "arrays",
        "subtopic": "Array Distance & Longest Non-Decreasing Subsequence",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 35,
        "question_type": "NAT",
        "marks": 1,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "Let A be an array containing integer values. The distance of A is defined as the "
            "minimum number of elements in A that must be replaced with another integer so that "
            "the resulting array is sorted in non-decreasing order.\n\n"
            "The distance of the array [2, 5, 3, 1, 4, 2, 6] is ______."
        ),
        "options": None,
        "correct_answer": {"min": 3, "max": 3},
        "detailed_explanation": (
            "To minimize replacements, keep the Longest Non-Decreasing Subsequence (LNDS) unchanged.\n"
            "In A = [2, 5, 3, 1, 4, 2, 6] (length n = 7), the longest non-decreasing subsequence is [2, 3, 4, 6] "
            "of length 4.\n"
            "Replacing the remaining 7 - 4 = 3 elements (e.g., yielding [2, 2, 3, 3, 4, 4, 6]) sorts A.\n"
            "Hence, the minimum number of replacements (distance) is 3.\n\n"
            "Official GATE 2024 CS-2 Key: 3."
        ),
        "source_reference": "GATE CSE 2024 Set 2 (CS-2), Q.35 — IISc Bengaluru Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2024-cs2-q36",
        "topic_slug": "arrays",
        "subtopic": "Pointer Arithmetic on Double Arrays",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 36,
        "question_type": "MCQ",
        "marks": 2,
        "negative_mark": 0.66,
        "difficulty": "Medium",
        "statement": (
            "Consider the following C program:\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "int main() {\n"
            "    double a[2] = {20.0, 25.0}, *p, *q;\n"
            "    p = a;\n"
            "    q = p + 1;\n"
            "    printf(\"%d,%d\", (int)(q - p), (int)(*q - *p));\n"
            "    return 0;\n"
            "}\n"
            "```\n\n"
            "Which one of the following is the output of the program?"
        ),
        "options": [
            "4,5",
            "1,5",
            "8,5",
            "1,25",
        ],
        "correct_answer": 1,
        "detailed_explanation": (
            "1. `p = a` points to `a[0]` (20.0), and `q = p + 1` points to `a[1]` (25.0).\n"
            "2. Pointer subtraction `q - p` returns the number of elements (not bytes) separating q and p, which is 1.\n"
            "3. Dereferenced difference `*q - *p` evaluates `25.0 - 20.0 = 5.0`, cast to `(int)` -> 5.\n"
            "4. Output printed is `1,5`.\n\n"
            "Official GATE 2024 CS-2 Key: (B)."
        ),
        "source_reference": "GATE CSE 2024 Set 2 (CS-2), Q.36 — IISc Bengaluru Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2024-cs2-q39",
        "topic_slug": "bst",
        "subtopic": "BST Insertion Order Independence & Traversals",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 39,
        "question_type": "MCQ",
        "marks": 2,
        "negative_mark": 0.66,
        "difficulty": "Easy",
        "statement": (
            "You are given a set V of distinct integers. A binary search tree T is created by "
            "inserting all elements of V one by one, starting with an empty tree. The tree T "
            "follows the convention that, at each node, all values stored in the left subtree "
            "of the node are smaller than the value stored at the node. You are not aware of the "
            "sequence in which these values were inserted into T, and you do not have access to T.\n\n"
            "Which one of the following statements is TRUE?"
        ),
        "options": [
            "Inorder traversal of T can be determined from V",
            "Root node of T can be determined from V",
            "Preorder traversal of T can be determined from V",
            "Postorder traversal of T can be determined from V",
        ],
        "correct_answer": 0,
        "detailed_explanation": (
            "An inorder traversal of any valid Binary Search Tree always visits keys in ascending sorted order, "
            "completely independent of insertion order. Hence sorting V yields the unique inorder traversal.\n"
            "By contrast, the root, preorder, and postorder sequences depend on the unknown insertion order.\n\n"
            "Official GATE 2024 CS-2 Key: (A)."
        ),
        "source_reference": "GATE CSE 2024 Set 2 (CS-2), Q.39 — IISc Bengaluru Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2024-cs2-q48",
        "topic_slug": "stack",
        "subtopic": "Two Bounded-Capacity Stacks Permutation",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 48,
        "question_type": "MSQ",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "Let S₁ and S₂ be two stacks. S₁ has a capacity of 4 elements, and S₂ has a capacity of "
            "2 elements. Stack S₁ already has 4 elements: 100, 200, 300, and 400 (with 400 at the top), "
            "whereas S₂ is empty. Only the following three operations are available:\n"
            "• PushToS2: Pop the top element from S₁ and push it on S₂.\n"
            "• PushToS1: Pop the top element from S₂ and push it on S₁.\n"
            "• GenerateOutput: Pop the top element from S₁ and output it to the user.\n\n"
            "(Pop is not allowed on an empty stack, and push is not allowed on a full stack.)\n\n"
            "Which of the following output sequences can be generated by using the above operations?"
        ),
        "options": [
            "100, 200, 400, 300",
            "200, 300, 400, 100",
            "400, 200, 100, 300",
            "300, 200, 400, 100",
        ],
        "correct_answer": [1, 2, 3],
        "detailed_explanation": (
            "- (A) is IMPOSSIBLE: To output 100 first, 400, 300, and 200 must all be popped off S₁ and held in S₂, "
            "which violates S₂'s maximum capacity of 2.\n"
            "- (B) 200, 300, 400, 100 is POSSIBLE: PushToS2 (400), PushToS2 (300), GenerateOutput (200), PushToS1 (300), "
            "GenerateOutput (300), PushToS1 (400), GenerateOutput (400), GenerateOutput (100).\n"
            "- (C) 400, 200, 100, 300 is POSSIBLE: GenerateOutput (400), PushToS2 (300), GenerateOutput (200), "
            "GenerateOutput (100), PushToS1 (300), GenerateOutput (300).\n"
            "- (D) 300, 200, 400, 100 is POSSIBLE: PushToS2 (400), GenerateOutput (300), GenerateOutput (200), "
            "PushToS1 (400), GenerateOutput (400), GenerateOutput (100).\n\n"
            "Official GATE 2024 CS-2 Key: (B), (C), (D)."
        ),
        "source_reference": "GATE CSE 2024 Set 2 (CS-2), Q.48 — IISc Bengaluru Official Paper & Key",
        "verification_status": "verified",
    },
]


def import_gate_2024_cse_ds_pyqs(apps_registry=None, only_if_subject_exists=False):
    """
    Idempotently imports all verified GATE CSE 2024 Programming & Data Structures PYQs
    under Programming and Data Structures without duplicating existing questions.
    """
    from apps.questions.importers.gate_2025_ds import DS_TOPICS_SPEC

    if apps_registry is not None:
        GatePaper = apps_registry.get_model("academics", "GatePaper")
        Branch = apps_registry.get_model("academics", "Branch")
        Subject = apps_registry.get_model("academics", "Subject")
        Topic = apps_registry.get_model("academics", "Topic")
        Question = apps_registry.get_model("questions", "Question")
    else:
        from apps.academics.models import GatePaper, Branch, Subject, Topic
        from apps.questions.models import Question

    if only_if_subject_exists and not Subject.objects.filter(
        slug="programming-and-data-structures"
    ).exists():
        return {"topics_ensured": 0, "created": 0, "updated": 0, "skipped": True}

    with transaction.atomic():
        cs_paper, _ = GatePaper.objects.get_or_create(
            code="CS",
            defaults={
                "name": "Computer Science and Information Technology",
                "is_active": True,
            },
        )
        cse_branch, _ = Branch.objects.get_or_create(
            code="CSE",
            defaults={
                "name": "Computer Science & Engineering",
                "slug": "computer-science-engineering",
                "is_active": True,
                "is_published": True,
            },
        )

        subject = Subject.objects.filter(slug="programming-and-data-structures").first()
        if not subject:
            subject = Subject.objects.create(
                branch=cse_branch,
                paper=cs_paper,
                code="CS-PDS",
                name="Programming and Data Structures",
                slug="programming-and-data-structures",
                order_index=5,
                description="C programming, recursion, arrays, stacks, queues, linked lists, trees, binary heaps, hashing & graphs.",
                icon_name="Code2",
                is_active=True,
                is_published=True,
            )

        topic_map = {}
        topics_ensured = 0
        for t in list(DS_TOPICS_SPEC) + list(GATE_2024_EXTRA_TOPICS_SPEC):
            topic_obj, _ = Topic.objects.get_or_create(
                subject=subject,
                slug=t["slug"],
                defaults={
                    "name": t["name"],
                    "order_index": t["order_index"],
                    "summary": t["summary"],
                    "is_active": True,
                    "is_published": True,
                },
            )
            if not topic_obj.is_active or not topic_obj.is_published:
                topic_obj.is_active = True
                topic_obj.is_published = True
                topic_obj.save(update_fields=["is_active", "is_published"])
            topic_map[t["slug"]] = topic_obj
            topics_ensured += 1

        created_count = 0
        updated_count = 0
        for q in GATE_2024_CS_DS_QUESTIONS:
            topic_obj = topic_map[q["topic_slug"]]
            _, created = Question.objects.update_or_create(
                external_key=q["external_key"],
                defaults={
                    "topic": topic_obj,
                    "question_type": q["question_type"],
                    "statement": q["statement"],
                    "options": q["options"],
                    "correct_answer": q["correct_answer"],
                    "detailed_explanation": q["detailed_explanation"],
                    "marks": q["marks"],
                    "negative_mark": q["negative_mark"],
                    "is_pyq": True,
                    "pyq_year": 2024,
                    "difficulty": q["difficulty"],
                    "exam_name": "GATE",
                    "paper_set": q["paper_set"],
                    "question_number": q["question_number"],
                    "subtopic": q["subtopic"],
                    "source_reference": q["source_reference"],
                    "verification_status": q["verification_status"],
                },
            )
            if created:
                created_count += 1
            else:
                updated_count += 1

    return {
        "topics_ensured": topics_ensured,
        "created": created_count,
        "updated": updated_count,
        "skipped": False,
    }
