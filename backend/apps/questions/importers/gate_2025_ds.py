"""
Verified GATE CSE 2025 Programming & Data Structures PYQs (CS-1 Forenoon & CS-2 Afternoon).
Every question statement, options, marks, and answer key was verified from official GATE 2025
papers / master answer keys (IIT Roorkee) and authoritative GATE PYQ archives.
"""

from django.db import transaction


DS_TOPICS_SPEC = [
    {
        "slug": "arrays",
        "name": "Arrays",
        "order_index": 10,
        "summary": "1D/2D arrays, bitonic arrays, index invariants, and pointer arithmetic in C.",
    },
    {
        "slug": "linked-lists",
        "name": "Linked Lists",
        "order_index": 11,
        "summary": "Singly and doubly linked lists, head/tail pointers, traversal, and node deletion.",
    },
    {
        "slug": "stack",
        "name": "Stack",
        "order_index": 12,
        "summary": "LIFO operations, stack augmentation, O(1) min-tracking, and expression evaluation.",
    },
    {
        "slug": "bst",
        "name": "BST",
        "order_index": 13,
        "summary": "Binary Search Tree insertion, edge depths, inorder properties, and skewed bounds.",
    },
    {
        "slug": "heaps",
        "name": "Heaps",
        "order_index": 14,
        "summary": "Binary Min-Heap / Max-Heap height bounds, complete binary tree representation, and build-heap.",
    },
    {
        "slug": "hashing",
        "name": "Hashing",
        "order_index": 15,
        "summary": "Open addressing, double hashing, probe sequences, and collision resolution.",
    },
    {
        "slug": "graph-traversals",
        "name": "Graph Traversals",
        "order_index": 16,
        "summary": "BFS and DFS trees, edge classification, shortest-path levels, and connected components.",
    },
    {
        "slug": "searching",
        "name": "Searching",
        "order_index": 17,
        "summary": "Binary search variants, bitonic array search, and comparison lower bounds.",
    },
    {
        "slug": "sorting",
        "name": "Sorting",
        "order_index": 18,
        "summary": "Bubble sort inversions, swap counts, and comparison-based sorting behavior.",
    },
    {
        "slug": "time-complexity",
        "name": "Time Complexity",
        "order_index": 19,
        "summary": "Asymptotic worst-case complexity of data structure melding and search operations.",
    },
    {
        "slug": "pseudocode-and-output-tracing",
        "name": "Pseudocode and Output Tracing",
        "order_index": 20,
        "summary": "C pointer arithmetic, string buffers, recursion dry-runs, and loop output tracing.",
    },
]


GATE_2025_CS_DS_QUESTIONS = [
    # ---------------- SET 1 (CS-1 FORENOON) ----------------
    {
        "external_key": "gate-2025-cs1-q26",
        "topic_slug": "bst",
        "subtopic": "BST Height, Inorder Traversal & Heap Comparison",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 26,
        "question_type": "MSQ",
        "marks": 1,
        "negative_mark": 0.0,
        "difficulty": "Easy",
        "statement": (
            "Which of the following statement(s) is/are TRUE for any binary search tree (BST) "
            "having n distinct integers?"
        ),
        "options": [
            "The maximum length of a path from the root node to any other node is (n - 1).",
            "An inorder traversal will always produce a sorted sequence of elements.",
            "Finding an element takes O(log₂ n) time in the worst case.",
            "Every BST is also a Min-Heap.",
        ],
        "correct_answer": [0, 1],
        "detailed_explanation": (
            "1. Statement (A) is TRUE: A path from the root to any node in an n-node tree visits at most n nodes, "
            "meaning it contains at most (n - 1) edges (attained in a skewed BST).\n"
            "2. Statement (B) is TRUE: By the BST invariant (left subtree < root < right subtree), an inorder "
            "traversal (Left -> Root -> Right) always yields keys in strictly ascending sorted order.\n"
            "3. Statement (C) is FALSE: For a skewed/unbalanced BST, the height is (n - 1), so searching takes O(n) "
            "worst-case time, not O(log₂ n).\n"
            "4. Statement (D) is FALSE: A BST does not satisfy completeness or the Min-Heap parent <= children property.\n\n"
            "Official GATE 2025 CS-1 Key: (A), (B)."
        ),
        "source_reference": "GATE CSE 2025 Set 1 (CS-1), Q.26 — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2025-cs1-q33",
        "topic_slug": "sorting",
        "subtopic": "Bubble Sort Swap Count & Inversions",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 33,
        "question_type": "NAT",
        "marks": 1,
        "negative_mark": 0.0,
        "difficulty": "Easy",
        "statement": (
            "The pseudocode of a function fun() is given below:\n\n"
            "```c\n"
            "fun(int A[0, ..., n-1]) {\n"
            "    for i = 0 to n - 2\n"
            "        for j = 0 to n - i - 2\n"
            "            if (A[j] > A[j+1]) then\n"
            "                swap A[j] and A[j+1]\n"
            "}\n"
            "```\n\n"
            "Let A[0, ..., 29] be an array storing 30 distinct integers in descending order. "
            "The number of swap operations that will be performed, if the function fun() is called "
            "with A[0, ..., 29] as argument, is ______."
        ),
        "options": None,
        "correct_answer": {"min": 435, "max": 435},
        "detailed_explanation": (
            "The pseudocode implements Bubble Sort. Each swap fixes exactly one inversion where A[j] > A[j+1].\n"
            "Because all n = 30 elements are initially in descending order, every pair (i, j) with i < j forms an inversion.\n"
            "Total swaps = n(n - 1) / 2 = (30 * 29) / 2 = 435.\n\n"
            "Official GATE 2025 CS-1 Key: 435."
        ),
        "source_reference": "GATE CSE 2025 Set 1 (CS-1), Q.33 — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2025-cs1-q34",
        "topic_slug": "pseudocode-and-output-tracing",
        "subtopic": "C Pointers & Call by Reference",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 34,
        "question_type": "NAT",
        "marks": 1,
        "negative_mark": 0.0,
        "difficulty": "Easy",
        "statement": (
            "Consider the following C program:\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "void foo(int *p, int x) {\n"
            "    *p = x;\n"
            "}\n"
            "int main() {\n"
            "    int *z;\n"
            "    int a = 20, b = 25;\n"
            "    z = &a;\n"
            "    foo(z, b);\n"
            "    printf(\"%d\", a);\n"
            "    return 0;\n"
            "}\n"
            "```\n\n"
            "The output of the given C program is ______."
        ),
        "options": None,
        "correct_answer": {"min": 25, "max": 25},
        "detailed_explanation": (
            "1. Variable a = 20, b = 25, and pointer z stores the address of a (&a).\n"
            "2. Calling foo(z, b) passes &a into pointer p and value 25 into x.\n"
            "3. Executing *p = x overwrites the memory at &a (variable a) with 25.\n"
            "4. printf prints the updated value of a, which is 25.\n\n"
            "Official GATE 2025 CS-1 Key: 25."
        ),
        "source_reference": "GATE CSE 2025 Set 1 (CS-1), Q.34 — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2025-cs1-q35",
        "topic_slug": "heaps",
        "subtopic": "Height of a Complete Binary Min-Heap",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 35,
        "question_type": "NAT",
        "marks": 1,
        "negative_mark": 0.0,
        "difficulty": "Easy",
        "statement": (
            "The height of any rooted tree is defined as the maximum number of edges in the path "
            "from the root node to any leaf node. Suppose a Min-Heap T stores 32 keys. "
            "The height of T is ______."
        ),
        "options": None,
        "correct_answer": {"min": 5, "max": 5},
        "detailed_explanation": (
            "A binary Min-Heap is a complete binary tree. For a complete binary tree with n nodes, "
            "the height (measured in edges from root to deepest leaf) is floor(log₂ n).\n"
            "Given n = 32: floor(log₂ 32) = 5.\n"
            "Level 0..4 hold 1 + 2 + 4 + 8 + 16 = 31 nodes, so the 32nd key goes to level 5 (5 edges from root).\n\n"
            "Official GATE 2025 CS-1 Key: 5."
        ),
        "source_reference": "GATE CSE 2025 Set 1 (CS-1), Q.35 — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2025-cs1-q61",
        "topic_slug": "pseudocode-and-output-tracing",
        "subtopic": "Recursive Array Traversal",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 61,
        "question_type": "NAT",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "Consider the following C program:\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "int foo(int S[], int size) {\n"
            "    if (size == 0) return 0;\n"
            "    if (size == 1) return 1;\n"
            "    if (S[0] != S[1]) return 1 + foo(S + 1, size - 1);\n"
            "    return foo(S + 1, size - 1);\n"
            "}\n"
            "int main() {\n"
            "    int A[] = {0, 1, 2, 2, 2, 0, 0, 1, 1};\n"
            "    printf(\"%d\", foo(A, 9));\n"
            "    return 0;\n"
            "}\n"
            "```\n\n"
            "The output printed by the given C program is ______."
        ),
        "options": None,
        "correct_answer": {"min": 5, "max": 5},
        "detailed_explanation": (
            "foo(S, size) counts the number of contiguous runs of equal elements in S:\n"
            "A = {0, 1, 2, 2, 2, 0, 0, 1, 1} (9 elements).\n"
            "Adjacent differences occur at:\n"
            "- S[0]=0 != S[1]=1 (+1)\n"
            "- S[1]=1 != S[2]=2 (+1)\n"
            "- S[4]=2 != S[5]=0 (+1)\n"
            "- S[6]=0 != S[7]=1 (+1)\n"
            "- Base case at size == 1 returns 1 (+1).\n"
            "Total = 1 + 1 + 1 + 1 + 1 = 5 (runs: {0}, {1}, {2,2,2}, {0,0}, {1,1}).\n\n"
            "Official GATE 2025 CS-1 Key: 5."
        ),
        "source_reference": "GATE CSE 2025 Set 1 (CS-1), Q.61 — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2025-cs1-q62",
        "topic_slug": "linked-lists",
        "subtopic": "Singly Linked List Pointer Traversal & Deletion",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 62,
        "question_type": "NAT",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "Let LIST be a datatype for an implementation of a linked list defined as follows:\n\n"
            "```c\n"
            "typedef struct list {\n"
            "    int data;\n"
            "    struct list *next;\n"
            "} LIST;\n"
            "```\n\n"
            "Suppose a program has created two linked lists, L1 and L2, whose contents are:\n"
            "L1: 1 -> 7 -> 12 -> 3 -> 9 -> 5 -> 11 -> 15 -> 8 -> NULL (9 nodes)\n"
            "L2: 1 -> 11 -> 6 -> 9 -> 15 -> 12 -> 4 -> NULL (7 nodes)\n\n"
            "Consider the following C program segment that modifies the list L1:\n\n"
            "```c\n"
            "int find(int query, LIST *list) {\n"
            "    while (list != NULL) {\n"
            "        if (list->data == query)\n"
            "            return 1;\n"
            "        list = list->next;\n"
            "    }\n"
            "    return 0;\n"
            "}\n"
            "int main() {\n"
            "    ...\n"
            "    ptr1 = L1;\n"
            "    ptr2 = L2;\n"
            "    while (ptr1->next != NULL) {\n"
            "        query = ptr1->next->data;\n"
            "        if (find(query, L2))\n"
            "            ptr1->next = ptr1->next->next;\n"
            "        else\n"
            "            ptr1 = ptr1->next;\n"
            "    }\n"
            "    ...\n"
            "}\n"
            "```\n\n"
            "The number of nodes that will be there in L1 after the execution of the code segment is ______."
        ),
        "options": None,
        "correct_answer": {"min": 5, "max": 5},
        "detailed_explanation": (
            "The loop starts with ptr1 at the head node (1) of L1 and inspects ptr1->next->data at each step.\n"
            "Note that the head node 1 itself is never checked/deleted because the loop inspects ptr1->next.\n"
            "Checking nodes after 1 in L1 against L2 = {1, 11, 6, 9, 15, 12, 4}:\n"
            "- 7: not in L2 -> kept\n"
            "- 12: in L2 -> removed\n"
            "- 3: not in L2 -> kept\n"
            "- 9: in L2 -> removed\n"
            "- 5: not in L2 -> kept\n"
            "- 11: in L2 -> removed\n"
            "- 15: in L2 -> removed\n"
            "- 8: not in L2 -> kept\n"
            "Remaining nodes in L1: 1 -> 7 -> 3 -> 5 -> 8 -> NULL, which is 5 nodes.\n\n"
            "Official GATE 2025 CS-1 Key: 5."
        ),
        "source_reference": "GATE CSE 2025 Set 1 (CS-1), Q.62 — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2025-cs1-q65",
        "topic_slug": "hashing",
        "subtopic": "Open Addressing & Double Hashing",
        "paper_set": "CS-1 (Set 1)",
        "question_number": 65,
        "question_type": "NAT",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "In a double hashing scheme, h₁(k) = k mod 11 and h₂(k) = 1 + (k mod 7) are the auxiliary "
            "hash functions. The size m of the hash table is 11. The hash function for the i-th probe in "
            "the open address table is [h₁(k) + i · h₂(k)] mod m.\n\n"
            "The following keys are inserted in the given order into an initially empty hash table:\n"
            "63, 50, 25, 79, 67, 24\n\n"
            "The slot at which key 24 gets stored is ______."
        ),
        "options": None,
        "correct_answer": {"min": 10, "max": 10},
        "detailed_explanation": (
            "1. Insert 63: h₁(63) = 63 mod 11 = 8 -> Slot 8.\n"
            "2. Insert 50: h₁(50) = 50 mod 11 = 6 -> Slot 6.\n"
            "3. Insert 25: h₁(25) = 25 mod 11 = 3 -> Slot 3.\n"
            "4. Insert 79: h₁(79) = 79 mod 11 = 2 -> Slot 2.\n"
            "5. Insert 67: h₁(67) = 67 mod 11 = 1 -> Slot 1.\n"
            "6. Insert 24:\n"
            "   h₁(24) = 24 mod 11 = 2; h₂(24) = 1 + (24 mod 7) = 1 + 3 = 4.\n"
            "   - i = 0: (2 + 0*4) mod 11 = 2 (occupied by 79)\n"
            "   - i = 1: (2 + 1*4) mod 11 = 6 (occupied by 50)\n"
            "   - i = 2: (2 + 2*4) mod 11 = 10 (empty!)\n\n"
            "Hence key 24 is stored at slot 10. Official GATE 2025 CS-1 Key: 10."
        ),
        "source_reference": "GATE CSE 2025 Set 1 (CS-1), Q.65 — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
    # ---------------- SET 2 (CS-2 AFTERNOON) ----------------
    {
        "external_key": "gate-2025-cs2-q19",
        "topic_slug": "arrays",
        "subtopic": "Character Arrays, Pointers & Overlapping Copy",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 19,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Medium",
        "statement": (
            "Consider the following C program:\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "void stringcopy(char *s, char *t) {\n"
            "    while (*t)\n"
            "        *s++ = *t++;\n"
            "}\n"
            "int main() {\n"
            "    char a[30] = \"@#Hello World!\";\n"
            "    stringcopy(a, a + 2);\n"
            "    printf(\"%s\\n\", a);\n"
            "    return 0;\n"
            "}\n"
            "```\n\n"
            "Which ONE of the following will be the output of the program?"
        ),
        "options": [
            "@#Hello World!",
            "Hello World!",
            "ello World!",
            "Hello World!d!",
        ],
        "correct_answer": 3,
        "detailed_explanation": (
            "1. Array a starts with \"@#Hello World!\\0\" (14 characters at indices 0..13, null byte at index 14).\n"
            "2. stringcopy(a, a + 2) sets s = &a[0] and t = &a[2].\n"
            "3. Because while (*t) stops as soon as *t == '\\0', it copies the 12 characters of \"Hello World!\" "
            "into a[0..11] and exits WITHOUT copying the null terminator.\n"
            "4. Indices a[12] and a[13] retain 'd' and '!', followed by the untouched '\\0' at a[14].\n"
            "5. Thus printf prints \"Hello World!d!\".\n\n"
            "Official GATE 2025 CS-2 Key: (D)."
        ),
        "source_reference": "GATE CSE 2025 Set 2 (CS-2), Q.19 — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2025-cs2-q29",
        "topic_slug": "graph-traversals",
        "subtopic": "BFS & DFS Trees in Undirected Graphs",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 29,
        "question_type": "MSQ",
        "marks": 1,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "Which of the following statements regarding Breadth First Search (BFS) and "
            "Depth First Search (DFS) on an undirected simple graph G is/are TRUE?"
        ),
        "options": [
            "A DFS tree of G is a Shortest Path tree of G.",
            "Every non-tree edge of G with respect to a DFS tree is a forward/back edge.",
            "If (u, v) is a non-tree edge of G with respect to a BFS tree, then the distances from the source vertex s to u and v in the BFS tree are within ±1 of each other.",
            "Both BFS and DFS can be used to find the connected components of G.",
        ],
        "correct_answer": [1, 2, 3],
        "detailed_explanation": (
            "1. (A) is FALSE: DFS does not visit vertices in shortest unweighted path order.\n"
            "2. (B) is TRUE: In an undirected graph, DFS has no cross edges—every non-tree edge connects an ancestor and descendant (a back edge, part of the forward/back category).\n"
            "3. (C) is TRUE: In a BFS tree of an unweighted graph, every edge (u, v) satisfies |dist(s, u) - dist(s, v)| <= 1.\n"
            "4. (D) is TRUE: Running BFS or DFS from each unvisited vertex identifies all connected components of G.\n\n"
            "Official GATE 2025 CS-2 Key: (B), (C), (D)."
        ),
        "source_reference": "GATE CSE 2025 Set 2 (CS-2), Q.29 — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2025-cs2-q35",
        "topic_slug": "bst",
        "subtopic": "BST Insertion Order & Node Depth",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 35,
        "question_type": "NAT",
        "marks": 1,
        "negative_mark": 0.0,
        "difficulty": "Easy",
        "statement": (
            "Suppose the values 10, -4, 15, 30, 20, 5, 60, 19 are inserted in that order into an "
            "initially empty binary search tree. Let T be the resulting binary search tree. "
            "The number of edges in the path from the node containing 19 to the root node of T is ______."
        ),
        "options": None,
        "correct_answer": {"min": 4, "max": 4},
        "detailed_explanation": (
            "Inserting sequentially into T:\n"
            "- 10 -> Root\n"
            "- -4 -> Left child of 10\n"
            "- 15 -> Right child of 10\n"
            "- 30 -> Right child of 15\n"
            "- 20 -> Left child of 30\n"
            "- 5 -> Right child of -4\n"
            "- 60 -> Right child of 30\n"
            "- 19 -> Left child of 20\n\n"
            "Path from 19 to root 10: 19 -> 20 -> 30 -> 15 -> 10, which has 4 edges.\n\n"
            "Official GATE 2025 CS-2 Key: 4."
        ),
        "source_reference": "GATE CSE 2025 Set 2 (CS-2), Q.35 — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2025-cs2-q41",
        "topic_slug": "searching",
        "subtopic": "Bitonic Array Search Complexity",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 41,
        "question_type": "MCQ",
        "marks": 2,
        "negative_mark": 0.66,
        "difficulty": "Medium",
        "statement": (
            "An array A of length n with distinct elements is said to be bitonic if there is an index "
            "1 <= i <= n such that A[1..i] is sorted in the non-decreasing order and A[i+1..n] is sorted "
            "in the non-increasing order. Which ONE of the following represents the best possible asymptotic "
            "bound for the worst-case number of comparisons by an algorithm that searches for an element "
            "in a bitonic array A?"
        ),
        "options": [
            "Θ(n)",
            "Θ(1)",
            "Θ(log² n)",
            "Θ(log n)",
        ],
        "correct_answer": 3,
        "detailed_explanation": (
            "1. Locate the peak element index i in Θ(log n) comparisons using binary search (checking A[mid] vs A[mid+1]).\n"
            "2. Run standard binary search on the sorted ascending prefix A[1..i] and the sorted descending suffix A[i+1..n], "
            "taking Θ(log n) comparisons each.\n"
            "3. Total worst-case comparisons = Θ(log n) + Θ(log n) = Θ(log n).\n\n"
            "Official GATE 2025 CS-2 Key: (D)."
        ),
        "source_reference": "GATE CSE 2025 Set 2 (CS-2), Q.41 — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2025-cs2-q45",
        "topic_slug": "stack",
        "subtopic": "Stack Augmentation with O(1) MIN Query",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 45,
        "question_type": "MSQ",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "Consider a stack data structure into which we can PUSH and POP records. Assume that each "
            "record pushed in the stack has a positive integer key and that all keys are distinct. We wish "
            "to augment the stack data structure with an O(1) time MIN operation that returns a pointer to "
            "the record with the smallest key present in the stack (1) without deleting the corresponding "
            "record, and (2) without increasing the complexities of the standard stack operations (PUSH and POP).\n\n"
            "Which one or more of the following approach(es) can achieve it?"
        ),
        "options": [
            "Keep with every record in the stack, a pointer to the record with the smallest key below it.",
            "Keep a pointer to the record with the smallest key in the stack.",
            "Keep an auxiliary array in which the key values of the records in the stack are maintained in sorted order.",
            "Keep a Min-Heap in which the key values of the records in the stack are maintained.",
        ],
        "correct_answer": [0],
        "detailed_explanation": (
            "1. (A) is CORRECT: Storing a pointer to the minimum-so-far below (or up to) each node lets PUSH compare "
            "only with top->min_ptr in O(1), POP drop the top frame in O(1) while exposing the valid previous min_ptr, "
            "and MIN read the top's pointer in O(1).\n"
            "2. (B) is INCORRECT: If the single global minimum record is popped, recomputing the next minimum takes O(n).\n"
            "3. (C) is INCORRECT: Keeping an auxiliary array sorted on PUSH/POP requires O(n) shifting.\n"
            "4. (D) is INCORRECT: Maintaining a Min-Heap takes O(log n) per PUSH/POP.\n\n"
            "Official GATE 2025 CS-2 Key: (A)."
        ),
        "source_reference": "GATE CSE 2025 Set 2 (CS-2), Q.45 — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2025-cs2-q62-ptr",
        "topic_slug": "pseudocode-and-output-tracing",
        "subtopic": "Array Indexing & Pointer Arithmetic in C",
        "paper_set": "CS-2 (Set 2)",
        "question_number": 62,
        "question_type": "NAT",
        "marks": 2,
        "negative_mark": 0.0,
        "difficulty": "Medium",
        "statement": (
            "Consider the following C program:\n\n"
            "```c\n"
            "#include <stdio.h>\n"
            "int main() {\n"
            "    int a;\n"
            "    int arr[5] = {30, 50, 10};\n"
            "    int *ptr;\n"
            "    ptr = &arr[0] + 1;\n"
            "    a = *ptr;\n"
            "    (*ptr)++;\n"
            "    ptr++;\n"
            "    printf(\"%d\", a + (*ptr) + arr[1]);\n"
            "    return 0;\n"
            "}\n"
            "```\n\n"
            "The output printed by the given C program is ______."
        ),
        "options": None,
        "correct_answer": {"min": 111, "max": 111},
        "detailed_explanation": (
            "1. arr = {30, 50, 10, 0, 0}.\n"
            "2. ptr = &arr[0] + 1 points to arr[1] (value 50).\n"
            "3. a = *ptr assigns a = 50.\n"
            "4. (*ptr)++ increments arr[1] from 50 to 51.\n"
            "5. ptr++ advances ptr to arr[2] (value 10).\n"
            "6. printf evaluates a + (*ptr) + arr[1] = 50 + 10 + 51 = 111.\n\n"
            "Official GATE 2025 CS-2 Key: 111."
        ),
        "source_reference": "GATE CSE 2025 Set 2 (CS-2), Q.62 — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2025-cs2-meld",
        "topic_slug": "time-complexity",
        "subtopic": "Data Structure Meld Worst-Case Complexity",
        "paper_set": "CS-2 (Set 2)",
        "question_number": None,
        "question_type": "MCQ",
        "marks": 2,
        "negative_mark": 0.66,
        "difficulty": "Medium",
        "statement": (
            "A meld operation on two instances of a data structure combines them into one single "
            "instance of the same data structure. Consider the following data structures:\n"
            "P: Unsorted doubly linked list with pointers to the head node and tail node of the list.\n"
            "Q: Min-heap implemented using an array.\n"
            "R: Binary Search Tree.\n\n"
            "Which ONE of the following options gives the worst-case time complexities for the meld "
            "operation on instances of size n of these data structures?"
        ),
        "options": [
            "P: Θ(1), Q: Θ(n), R: Θ(n)",
            "P: Θ(1), Q: Θ(n log n), R: Θ(n)",
            "P: Θ(n), Q: Θ(n log n), R: Θ(n²)",
            "P: Θ(1), Q: Θ(n), R: Θ(n log n)",
        ],
        "correct_answer": 0,
        "detailed_explanation": (
            "1. P (Unsorted doubly linked list with head & tail pointers): Link list1.tail->next = list2.head and "
            "list2.head->prev = list1.tail in Θ(1).\n"
            "2. Q (Array Min-Heap): Concatenate both size-n arrays (Θ(n)) and run bottom-up Build-Heap in Θ(n).\n"
            "3. R (Binary Search Tree): Obtain two sorted lists via inorder traversal (Θ(n)), merge the sorted "
            "arrays (Θ(n)), and build a balanced BST from the sorted array in Θ(n).\n\n"
            "Official GATE 2025 CS-2 Key: (A)."
        ),
        "source_reference": "GATE CSE 2025 Set 2 (CS-2) — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
    {
        "external_key": "gate-2025-cs2-unordered-not-largest",
        "topic_slug": "searching",
        "subtopic": "Minimum Comparisons in Unordered List",
        "paper_set": "CS-2 (Set 2)",
        "question_number": None,
        "question_type": "MCQ",
        "marks": 1,
        "negative_mark": 0.33,
        "difficulty": "Easy",
        "statement": (
            "Consider an unordered list of N distinct integers. What is the minimum number of element "
            "comparisons required to find an integer in the list that is NOT the largest in the list?"
        ),
        "options": [
            "1",
            "N - 1",
            "N",
            "2N - 1",
        ],
        "correct_answer": 0,
        "detailed_explanation": (
            "To guarantee finding an element that is NOT the largest, compare any two distinct elements x and y. "
            "The smaller of the two is strictly less than the other, so it can never be the largest element in the list. "
            "This requires only 1 comparison regardless of N.\n\n"
            "Official GATE 2025 CS-2 Key: (A) 1."
        ),
        "source_reference": "GATE CSE 2025 Set 2 (CS-2) — IIT Roorkee Official Paper & Key",
        "verification_status": "verified",
    },
]


def import_gate_2025_cse_ds_pyqs(apps_registry=None, only_if_subject_exists=False):
    """
    Idempotently imports all verified GATE CSE 2025 Data Structures PYQs under
    Programming and Data Structures without duplicating existing questions.
    """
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
        for t in DS_TOPICS_SPEC:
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
        for q in GATE_2025_CS_DS_QUESTIONS:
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
                    "pyq_year": 2025,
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
