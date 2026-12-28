"""
Complete beginner-friendly interactive content for:
SUBJECT 03: NumPy -> Module 01: Introduction to NumPy
Includes all 6 exact steps, structured lesson_data (visual diagrams, comparison tables,
real-world examples, important notes, screenshots/walkthroughs, quick practice tasks),
plus Module 01 Completion Assessment (10 MCQs + 5 Coding Practice Questions).
"""


NUMPY_MODULE_01_STEPS = [
    {
        "order_index": 1,
        "title": "What is NumPy?",
        "points_reward": 10,
        "learning_objective": (
            "Understand what NumPy (Numerical Python) is, what a numerical array looks like, "
            "and why Data Science, Machine Learning, and scientific computing libraries depend on it."
        ),
        "practical_instructions": (
            "Read the concept explanation below, inspect the marks array diagram, and run the "
            "code example in the CodexPetra Python Practice Lab (or locally in VS Code / Google Colab). "
            "Then complete the quick practice activity."
        ),
        "step_by_step_guide": [
            "Understand that NumPy stands for Numerical Python and stores numbers in contiguous typed arrays.",
            "Compare a standard Python list of student marks with a NumPy ndarray.",
            "Run the sample marks script in the Python Practice Lab and inspect the computed mean and total.",
            "Summarize NumPy in your own words in the Practice Activity below.",
        ],
        "code_snippets": [
            {
                "title": "Example: Storing Student Marks with NumPy",
                "language": "python",
                "filename": "step1_what_is_numpy.py",
                "runnable": True,
                "code": (
                    "import numpy as np\n\n"
                    "marks = np.array([75, 80, 65, 90, 85])\n\n"
                    "print(\"Marks Array:\", marks)\n"
                    "print(\"Average Marks:\", np.mean(marks))\n"
                    "print(\"Highest Marks:\", np.max(marks))"
                ),
                "expected_output": "Marks Array: [75 80 65 90 85]\nAverage Marks: 79.0\nHighest Marks: 90",
                "explanation": (
                    "`np.array([...])` converts the Python list of 5 student marks into a contiguous NumPy array, "
                    "allowing instant aggregate calculations like `np.mean(marks)` and `np.max(marks)`."
                ),
            }
        ],
        "ide_instructions": "Try this directly in the Python Practice Lab below, or run it in Google Colab / VS Code (`pip install numpy`).",
        "expected_output": "Marks Array: [75 80 65 90 85]\nAverage Marks: 79.0\nHighest Marks: 90",
        "common_errors": [
            {
                "error": "ModuleNotFoundError: No module named 'numpy'",
                "cause": "NumPy is not installed in the active local Python environment.",
                "fix": "Run `pip install numpy` in your local terminal (or use Google Colab / CodexPetra Practice Lab where NumPy is preloaded).",
            }
        ],
        "lesson_data": {
            "simple_explanation": [
                "NumPy stands for Numerical Python. It is the foundational open-source Python library built for fast numerical and scientific computing.",
                "At the center of NumPy is the array (called ndarray) — a grid of values of the same data type stored side-by-side in memory.",
                "Because libraries like Pandas, Scikit-learn, TensorFlow, PyTorch, and Matplotlib are built on top of NumPy, learning NumPy is essential for Data Science and Machine Learning.",
            ],
            "real_world_example": {
                "title": "Real-World Example: Classroom Student Marks",
                "scenario": "Suppose we have the exam marks of 5 students: marks = [75, 80, 65, 90, 85]. Instead of writing manual loops to add bonus marks or calculate class averages across thousands of students, NumPy performs these calculations in a single vectorized step.",
                "code": "marks = [75, 80, 65, 90, 85]\n# With NumPy:\nimport numpy as np\nmarks_arr = np.array(marks)\nprint(marks_arr + 5)  # Add 5 grace marks to every student",
                "output": "[80 85 70 95 90]",
            },
            "visual_diagram": {
                "type": "marks_array",
                "title": "Visual Representation of a 1D NumPy Array",
                "caption": "Every element occupies a contiguous typed slot with a zero-based index.",
                "elements": [75, 80, 65, 90, 85],
                "label": "marks = np.array([75, 80, 65, 90, 85])",
            },
            "important_notes": [
                "NumPy stands for Numerical Python.",
                "All elements in a standard NumPy numeric array share the same data type (such as int64 or float64), making math fast and predictable.",
                "Used heavily in Data Analysis, Image Processing (pixels as 2D/3D arrays), Financial Modeling, and AI/ML.",
            ],
            "practice_activities": [
                {
                    "id": "np-s1-reflect",
                    "type": "reflection",
                    "title": "Quick Practice 1: Explain in Your Own Words",
                    "prompt": "Explain in 2–3 sentences what NumPy is, what its full form is, and why Data Scientists use it instead of plain Python lists.",
                },
                {
                    "id": "np-s1-code",
                    "type": "code",
                    "title": "Quick Practice 2: Grace Marks Calculation",
                    "prompt": "Create a NumPy array `marks = np.array([75, 80, 65, 90, 85])`, add 5 bonus marks to every element, and print the updated array.",
                    "starter_code": "import numpy as np\n\nmarks = np.array([75, 80, 65, 90, 85])\n# Add 5 to every mark and print\n",
                    "expected_output": "[80 85 70 95 90]",
                    "solution_hint": "Use `print(marks + 5)`.",
                },
            ],
        },
    },
    {
        "order_index": 2,
        "title": "Why NumPy?",
        "points_reward": 10,
        "learning_objective": (
            "Understand the core advantages of NumPy: C-backed speed, compact memory usage, "
            "vectorized element-wise operations, multidimensional arrays, and built-in math functions."
        ),
        "practical_instructions": (
            "Explore why multiplying a NumPy array multiplies every number directly without writing a Python `for` loop, "
            "then test vectorized multiplication in the Python Practice Lab."
        ),
        "step_by_step_guide": [
            "Review how Python lists store pointers to boxed objects whereas NumPy stores raw typed numbers contiguously.",
            "Run the vectorized `numbers * 2` example and observe that every element doubles automatically.",
            "Complete the practice task by multiplying a NumPy array by 3.",
        ],
        "code_snippets": [
            {
                "title": "Example: Vectorized Multiplication in NumPy",
                "language": "python",
                "filename": "step2_why_numpy.py",
                "runnable": True,
                "code": (
                    "import numpy as np\n\n"
                    "numbers = np.array([10, 20, 30, 40])\n\n"
                    "print(numbers * 2)"
                ),
                "expected_output": "[20 40 60 80]",
                "explanation": (
                    "NumPy applies `* 2` in compiled C across every element at once (vectorization), "
                    "so you do not need a Python `for` loop."
                ),
            },
            {
                "title": "Comparison: Python Loop vs NumPy Vectorization",
                "language": "python",
                "filename": "step2_comparison.py",
                "runnable": True,
                "code": (
                    "import numpy as np\n\n"
                    "# Python List requires a loop or comprehension\n"
                    "py_list = [10, 20, 30, 40]\n"
                    "doubled_list = [x * 2 for x in py_list]\n"
                    "print(\"Python List with loop:\", doubled_list)\n\n"
                    "# NumPy performs vectorized math directly\n"
                    "np_arr = np.array([10, 20, 30, 40])\n"
                    "print(\"NumPy vectorized:\", np_arr * 2)"
                ),
                "expected_output": "Python List with loop: [20, 40, 60, 80]\nNumPy vectorized: [20 40 60 80]",
                "explanation": (
                    "Both produce doubled values, but NumPy's vectorized expression is cleaner and scales to millions of numbers rapidly."
                ),
            },
        ],
        "ide_instructions": "Click Run Code on either example to execute it inside the CodexPetra Python Practice Lab.",
        "expected_output": "[20 40 60 80]",
        "common_errors": [
            {
                "error": "TypeError: can't multiply sequence by non-int of type 'float'",
                "cause": "Trying to multiply a Python list by a decimal like `1.5` instead of converting to a NumPy array first.",
                "fix": "Convert the list with `np.array(...)` before performing scalar multiplication.",
            }
        ],
        "lesson_data": {
            "simple_explanation": [
                "Faster numerical calculations: NumPy's core loops run in pre-compiled C rather than interpreted Python bytecode.",
                "Memory efficiency: A NumPy array stores homogeneous numeric values directly in contiguous RAM instead of scattering separate Python object headers.",
                "Vectorized operations: Expressions like `numbers * 2` or `prices + tax` apply to every item automatically without explicit loops.",
                "Multidimensional arrays & rich math: Supports 1D, 2D, and nD matrices plus functions for trigonometry, statistics, and linear algebra.",
            ],
            "real_world_example": {
                "title": "Real-World Example: Applying a 10% Discount to 100,000 Product Prices",
                "scenario": "In an e-commerce analytics pipeline, you have an array of product prices and want to calculate discounted prices (`prices * 0.90`). NumPy computes all prices in one vectorized line.",
                "code": "import numpy as np\nprices = np.array([1000, 2500, 500, 1200])\nprint(prices * 0.90)",
                "output": "[ 900. 2250.  450. 1080.]",
            },
            "visual_diagram": {
                "type": "vectorization_flow",
                "title": "Why NumPy Can Multiply All Elements Directly",
                "caption": "Scalar `2` is broadcast across every contiguous element inside compiled C loops.",
                "input_values": [10, 20, 30, 40],
                "operator": "× 2 (Vectorized C Loop)",
                "output_values": [20, 40, 60, 80],
            },
            "important_notes": [
                "Vectorization eliminates slow Python `for` loops in numerical code.",
                "NumPy arrays require less memory than Python lists for large numeric datasets.",
                "Every ML model training step (dot products, gradients, matrix transforms) relies on vectorized array math.",
            ],
            "practice_activities": [
                {
                    "id": "np-s2-code",
                    "type": "code",
                    "title": "Quick Practice: Multiply Elements by 3",
                    "prompt": "Create a NumPy array `nums = np.array([5, 10, 15, 20])` and print the result of multiplying all elements by 3.",
                    "starter_code": "import numpy as np\n\nnums = np.array([5, 10, 15, 20])\n# Multiply all elements by 3 and print\n",
                    "expected_output": "[15 30 45 60]",
                    "solution_hint": "Use `print(nums * 3)`.",
                }
            ],
        },
    },
    {
        "order_index": 3,
        "title": "Python Lists vs NumPy Arrays",
        "points_reward": 10,
        "learning_objective": (
            "Distinguish Python lists from NumPy arrays across behavior (`* 2` repetition vs element-wise multiplication), "
            "memory layout, speed, and multidimensional support."
        ),
        "practical_instructions": (
            "Run both the Python List example and the NumPy Array example side by side to observe why `numbers * 2` "
            "behaves completely differently."
        ),
        "step_by_step_guide": [
            "Execute `numbers * 2` on a Python list `[10, 20, 30, 40]` and observe list repetition.",
            "Execute `numbers * 2` on `np.array([10, 20, 30, 40])` and observe element-wise multiplication.",
            "Study the feature comparison table and memory layout diagram.",
        ],
        "code_snippets": [
            {
                "title": "Python List: Repetition on `* 2`",
                "language": "python",
                "filename": "step3_python_list.py",
                "runnable": True,
                "code": "numbers = [10, 20, 30, 40]\nprint(numbers * 2)",
                "expected_output": "[10, 20, 30, 40, 10, 20, 30, 40]",
                "explanation": "Multiplying a Python list by 2 repeats the list elements twice instead of doubling each number.",
            },
            {
                "title": "NumPy Array: Element-Wise Math on `* 2`",
                "language": "python",
                "filename": "step3_numpy_array.py",
                "runnable": True,
                "code": "import numpy as np\n\nnumbers = np.array([10, 20, 30, 40])\nprint(numbers * 2)",
                "expected_output": "[20 40 60 80]",
                "explanation": "Multiplying a NumPy array by 2 multiplies every individual number in the array by 2.",
            },
        ],
        "ide_instructions": "Run both snippets in the Python Practice Lab and notice the comma-separated list vs space-separated NumPy array output.",
        "expected_output": "Python List: [10, 20, 30, 40, 10, 20, 30, 40]\nNumPy Array: [20 40 60 80]",
        "common_errors": [
            {
                "error": "Unexpected list duplication when doing `data * 2`",
                "cause": "`data` is still a plain Python `list`, not a `numpy.ndarray`.",
                "fix": "Convert `data = np.array(data)` before doing numerical math.",
            }
        ],
        "lesson_data": {
            "simple_explanation": [
                "Python lists are general-purpose containers that can mix strings, integers, and objects, so Python treats `list * 2` as repeating the container.",
                "NumPy arrays are specialized for numerical data: every item shares one fixed type, so `array * 2` performs mathematical multiplication on every number.",
            ],
            "real_world_example": {
                "title": "Real-World Example: Temperature Conversion (°C to °F)",
                "scenario": "Given sensor readings `[20, 25, 30]`, doing `readings * 1.8 + 32` fails on a Python list (`TypeError`) but converts all readings cleanly in NumPy.",
                "code": "import numpy as np\ncelsius = np.array([20, 25, 30])\nfahrenheit = celsius * 1.8 + 32\nprint(fahrenheit)",
                "output": "[68. 77. 86.]",
            },
            "comparison_table": {
                "headers": ["Feature", "Python List", "NumPy Array"],
                "rows": [
                    ["Data storage", "General-purpose", "Numerical data"],
                    ["Mathematical operations", "Usually require loops", "Vectorized operations"],
                    ["Speed", "Generally slower for numerical workloads", "Generally faster"],
                    ["Memory", "Usually more overhead", "More memory efficient for numerical data"],
                    ["Dimensions", "Nested lists", "Native multidimensional arrays"],
                ],
            },
            "visual_diagram": {
                "type": "list_vs_numpy",
                "title": "Visual Structure: Python List (Pointer Array) vs NumPy ndarray (Contiguous Memory)",
                "caption": "Python lists store pointers to separate objects in memory; NumPy packs uniform values side-by-side.",
            },
            "important_notes": [
                "Notice commas in printed Python lists `[20, 40]` vs spaces in printed NumPy arrays `[20 40]`.",
                "Use Python lists when storing mixed types (names + objects); use NumPy arrays for numerical computation.",
            ],
            "practice_activities": [
                {
                    "id": "np-s3-predict",
                    "type": "predict",
                    "title": "Quick Practice: Predict & Compare Output",
                    "prompt": "Predict the output of `numbers = [2, 4, 6]; print(numbers * 2)` versus `np.array([2, 4, 6]) * 2`, then verify in the Practice Lab.",
                    "starter_code": "import numpy as np\n\npy_numbers = [2, 4, 6]\nnp_numbers = np.array([2, 4, 6])\n\nprint(\"List:\", py_numbers * 2)\nprint(\"NumPy:\", np_numbers * 2)\n",
                    "expected_output": "List: [2, 4, 6, 2, 4, 6]\nNumPy: [ 4  8 12]",
                    "solution_hint": "List repeats `[2, 4, 6, 2, 4, 6]`; NumPy multiplies `[ 4  8 12]`.",
                }
            ],
        },
    },
    {
        "order_index": 4,
        "title": "NumPy Installation",
        "points_reward": 10,
        "learning_objective": (
            "Install NumPy locally using pip or use NumPy pre-installed in Google Colab, "
            "and verify the installed version using `np.__version__`."
        ),
        "practical_instructions": (
            "Follow Method A (Google Colab) or Method B (Local Computer Terminal) to verify NumPy installation. "
            "Check the genuine terminal installation output below and run the version check in the Practice Lab."
        ),
        "step_by_step_guide": [
            "Method A (Google Colab): Open colab.research.google.com, click File -> New notebook, type `import numpy as np; print(np.__version__)` in a code cell, and click the Play/Run button.",
            "Method B (Local Terminal): Open VS Code / Command Prompt / PowerShell inside your `.venv` and run `pip install numpy` (or `python -m pip install numpy`).",
            "Verify installation by running `import numpy as np; print(np.__version__)`.",
        ],
        "code_snippets": [
            {
                "title": "Method A & Verify: Check Installed NumPy Version",
                "language": "python",
                "filename": "verify_numpy.py",
                "runnable": True,
                "code": "import numpy as np\n\nprint(np.__version__)",
                "expected_output": "2.x.x (prints active NumPy version)",
                "explanation": "Imports NumPy and prints the `__version__` attribute to confirm NumPy is ready.",
            },
            {
                "title": "Method B: Install NumPy via Terminal (pip)",
                "language": "bash",
                "filename": "terminal",
                "runnable": False,
                "code": "pip install numpy\n\n# Alternative if pip is not directly on PATH:\npython -m pip install numpy",
                "expected_output": "Collecting numpy\n  Using cached numpy-2.2.6-cp310-cp310-win_amd64.whl (12.9 MB)\nInstalling collected packages: numpy\nSuccessfully installed numpy-2.2.6",
                "explanation": "Installs the latest stable NumPy wheel into your active Python virtual environment.",
            },
        ],
        "ide_instructions": "On your own machine, activate `.venv` first (` .venv\\Scripts\\Activate.ps1` on Windows) before running `pip install numpy`.",
        "expected_output": "Successfully installed numpy-2.2.6\n2.2.6",
        "common_errors": [
            {
                "error": "'pip' is not recognized as an internal or external command",
                "cause": "Python Scripts folder is not on system PATH.",
                "fix": "Run `python -m pip install numpy` (or `py -m pip install numpy` on Windows).",
            }
        ],
        "lesson_data": {
            "simple_explanation": [
                "Method A — Google Colab: Google Colab runs Python in the cloud with NumPy already pre-installed. You only need a browser and a Google account.",
                "Method B — Local Computer (VS Code / Terminal): When working offline on your laptop, install NumPy once inside your project's virtual environment using pip.",
            ],
            "real_world_example": {
                "title": "Real-World Example: Verifying Environment Dependencies Before Running ML Code",
                "scenario": "Every Data Science project checks package versions at startup so results stay reproducible across teammates' laptops and cloud notebooks.",
                "code": "import numpy as np\nprint(\"Active NumPy Version:\", np.__version__)",
                "output": "Active NumPy Version: 2.2.6",
            },
            "visual_diagram": {
                "type": "colab_and_terminal_guide",
                "title": "Step-by-Step Interface Walkthrough: Google Colab & Verified Terminal Output",
                "caption": "Genuine terminal installation output captured from a real Python virtual environment alongside Google Colab workflow callouts.",
                "verified_terminal": (
                    "$ python -m pip install numpy\n"
                    "Collecting numpy\n"
                    "  Using cached numpy-2.2.6-cp310-cp310-win_amd64.whl (12.9 MB)\n"
                    "Installing collected packages: numpy\n"
                    "Successfully installed numpy-2.2.6\n\n"
                    "$ python -c \"import numpy as np; print(np.__version__)\"\n"
                    "2.2.6"
                ),
            },
            "screenshots": [],
            "important_notes": [
                "In Google Colab, press `Shift + Enter` to execute the current code cell and view output directly below it.",
                "Always activate your virtual environment (`.venv`) before running `pip install numpy` locally so system Python stays clean.",
            ],
            "practice_activities": [
                {
                    "id": "np-s4-code",
                    "type": "code",
                    "title": "Quick Practice: Display Installed NumPy Version",
                    "prompt": "Run Python code to import NumPy and display its installed version (`np.__version__`).",
                    "starter_code": "import numpy as np\n\n# Print the installed NumPy version\n",
                    "expected_output": "Prints the active NumPy version string (e.g. 2.x.x)",
                    "solution_hint": "Use `print(np.__version__)`.",
                }
            ],
        },
    },
    {
        "order_index": 5,
        "title": "Importing NumPy",
        "points_reward": 10,
        "learning_objective": (
            "Understand why Python libraries must be imported before use, how `import numpy as np` creates a standard alias, "
            "and how to avoid common beginner import mistakes."
        ),
        "practical_instructions": (
            "Practice importing NumPy with and without an alias, inspect the `numpy -> np -> np.array()` pipeline, "
            "and complete the import exercise."
        ),
        "step_by_step_guide": [
            "Observe `import numpy` (full name) vs `import numpy as np` (industry-standard alias).",
            "Trace the visual pipeline: `numpy` library -> `np` alias -> `np.array()` method call.",
            "Review the 4 common beginner mistakes so you recognize and fix them immediately.",
        ],
        "code_snippets": [
            {
                "title": "Standard Import with Alias `np`",
                "language": "python",
                "filename": "step5_importing_numpy.py",
                "runnable": True,
                "code": (
                    "import numpy as np\n\n"
                    "numbers = np.array([10, 20, 30])\n\n"
                    "print(numbers)"
                ),
                "expected_output": "[10 20 30]",
                "explanation": "`as np` gives the `numpy` module the short alias `np`, which is used across nearly all Data Science documentation and codebases.",
            },
            {
                "title": "Importing Without Alias (Verbose)",
                "language": "python",
                "filename": "step5_import_full.py",
                "runnable": True,
                "code": "import numpy\n\nnumbers = numpy.array([10, 20, 30])\nprint(numbers)",
                "expected_output": "[10 20 30]",
                "explanation": "Works identically, but typing `numpy.` repeatedly is slower than `np.`.",
            },
        ],
        "ide_instructions": "Always place `import numpy as np` at the very top of your Python file or first Colab notebook cell.",
        "expected_output": "[10 20 30]",
        "common_errors": [
            {
                "error": "NameError: name 'np' is not defined",
                "cause": "Forgot to import NumPy, or imported `import numpy` without `as np` and then typed `np.array(...)`.",
                "fix": "Add `import numpy as np` at the top of your script.",
            },
            {
                "error": "ModuleNotFoundError: No module named 'numpi' (or 'NumPy')",
                "cause": "Incorrect spelling or uppercase letters (`import` names in Python are lowercase and exact).",
                "fix": "Use lowercase exact spelling: `import numpy as np`.",
            },
            {
                "error": "AttributeError: module 'numpy' has no attribute 'arrey'",
                "cause": "Typo in function name (`arrey` instead of `array`).",
                "fix": "Check spelling: `np.array(...)`.",
            },
        ],
        "lesson_data": {
            "simple_explanation": [
                "Python keeps startup fast by loading only built-in features automatically. External or specialized libraries like NumPy must be imported in your script before you call their functions.",
                "Writing `import numpy as np` binds the `numpy` package to the short name `np` so you can write concise, readable code like `np.array(...)` and `np.mean(...)`.",
            ],
            "real_world_example": {
                "title": "Real-World Example: Standard Data Science Imports Header",
                "scenario": "Almost every Kaggle notebook, research paper repo, and production ML pipeline starts with standard aliases: `import numpy as np` and `import pandas as pd`.",
                "code": "import numpy as np\nsales = np.array([120, 145, 160])\nprint(\"Total Sales:\", np.sum(sales))",
                "output": "Total Sales: 425",
            },
            "visual_diagram": {
                "type": "import_pipeline",
                "title": "How Aliasing Works: numpy → np → np.array()",
                "caption": "The `as np` keyword creates a clean local shortcut pointing to the full `numpy` library.",
            },
            "important_notes": [
                "`np` is a universal convention — always prefer `import numpy as np` for readability.",
                "Never name your own Python file `numpy.py`, otherwise Python will import your file instead of the real NumPy library!",
            ],
            "practice_activities": [
                {
                    "id": "np-s5-code",
                    "type": "code",
                    "title": "Quick Practice: Import with Alias & Create Array",
                    "prompt": "Import NumPy using the alias `np`, create an array `[5, 15, 25]`, and print it.",
                    "starter_code": "# Import numpy as np below\n\n# Create and print [5, 15, 25]\n",
                    "expected_output": "[ 5 15 25]",
                    "solution_hint": "Write `import numpy as np`, then `print(np.array([5, 15, 25]))`.",
                }
            ],
        },
    },
    {
        "order_index": 6,
        "title": "Understanding ndarray",
        "points_reward": 15,
        "learning_objective": (
            "Understand NumPy's core `ndarray` (N-dimensional array) object, construct 1D, 2D, and 3D arrays, "
            "and inspect `ndim`, `shape`, `size`, and `dtype` attributes."
        ),
        "practical_instructions": (
            "Study the 1D, 2D, and 3D visual diagrams below, run both Examples 1 and 2 in the Python Practice Lab, "
            "and complete the 2D array practice challenge."
        ),
        "step_by_step_guide": [
            "Learn that `ndarray` stands for N-dimensional array — NumPy's core data structure.",
            "Run Example 1 (1D array) and inspect `ndim` (1), `shape` `(4,)`, `size` (4), and `dtype`.",
            "Run Example 2 (2D array) and observe `shape` `(2, 3)` representing 2 rows and 3 columns.",
            "Inspect the 1D, 2D, and 3D diagrams and build your own 2x3 array in the practice task.",
        ],
        "code_snippets": [
            {
                "title": "Example 1: One-Dimensional (1D) ndarray & Attributes",
                "language": "python",
                "filename": "step6_1d_ndarray.py",
                "runnable": True,
                "code": (
                    "import numpy as np\n\n"
                    "arr = np.array([10, 20, 30, 40])\n\n"
                    "print(arr)\n"
                    "print(\"ndim:\", arr.ndim)\n"
                    "print(\"shape:\", arr.shape)\n"
                    "print(\"size:\", arr.size)\n"
                    "print(\"dtype:\", arr.dtype)"
                ),
                "expected_output": "[10 20 30 40]\nndim: 1\nshape: (4,)\nsize: 4\ndtype: int64",
                "explanation": (
                    "`ndim` reports 1 dimension, `shape` is `(4,)` (4 elements along axis 0), "
                    "`size` is total element count `4`, and `dtype` shows the underlying integer type."
                ),
            },
            {
                "title": "Example 2: Two-Dimensional (2D) ndarray (2 Rows × 3 Columns)",
                "language": "python",
                "filename": "step6_2d_ndarray.py",
                "runnable": True,
                "code": (
                    "import numpy as np\n\n"
                    "arr = np.array([\n"
                    "    [10, 20, 30],\n"
                    "    [40, 50, 60]\n"
                    "])\n\n"
                    "print(arr)\n"
                    "print(\"ndim:\", arr.ndim)\n"
                    "print(\"shape:\", arr.shape)\n"
                    "print(\"size:\", arr.size)"
                ),
                "expected_output": "[[10 20 30]\n [40 50 60]]\nndim: 2\nshape: (2, 3)\nsize: 6",
                "explanation": (
                    "This 2D matrix has 2 rows and 3 columns, so `shape` is `(2, 3)`, `ndim` is `2`, and total `size` is `2 * 3 = 6`."
                ),
            },
        ],
        "ide_instructions": "Run both 1D and 2D examples in the Python Practice Lab and try changing rows/columns to see how `.shape` updates.",
        "expected_output": "(2, 3)",
        "common_errors": [
            {
                "error": "ValueError: setting an array element with a sequence (inhomogeneous shape)",
                "cause": "Rows in a 2D array have unequal lengths (e.g., Row 0 has 3 items and Row 1 has 2 items).",
                "fix": "Ensure every row inside a 2D `np.array([...])` has the exact same number of columns.",
            }
        ],
        "lesson_data": {
            "simple_explanation": [
                "`ndarray` stands for N-dimensional array. It is NumPy's primary array object capable of representing 1D vectors, 2D tables/matrices, and 3D+ tensors.",
                "Key attributes on every `ndarray`: `ndim` (number of axes/dimensions), `shape` (tuple of size along each axis, e.g. `(rows, cols)`), `size` (total number of elements), and `dtype` (element data type).",
            ],
            "real_world_example": {
                "title": "Real-World Example: Images & Tabular Datasets as ndarrays",
                "scenario": "A single row of 4 sensor readings is a 1D array `(4,)`. A spreadsheet of 100 students and 5 subjects is a 2D array `(100, 5)`. A color RGB image of size 256×256 is a 3D array `(256, 256, 3)`.",
                "code": "import numpy as np\nimg_patch = np.zeros((2, 2, 3), dtype=int)\nprint(\"3D shape:\", img_patch.shape, \"ndim:\", img_patch.ndim)",
                "output": "3D shape: (2, 2, 3) ndim: 3",
            },
            "visual_diagram": {
                "type": "ndarray_dimensions",
                "title": "Visualizing 1D, 2D, and 3D ndarray Structures",
                "caption": "1D has 1 axis (vector), 2D has rows × columns (matrix), and 3D stacks multiple 2D matrices along depth.",
            },
            "important_notes": [
                "In a 2D array, `shape` is always `(rows, columns)`: `(2, 3)` means 2 rows and 3 columns.",
                "`size` is always equal to the product of the numbers in `shape`.",
                "`dtype` is inferred automatically (e.g. `int64` / `int32` for integers, `float64` if any decimal is present).",
            ],
            "practice_activities": [
                {
                    "id": "np-s6-code",
                    "type": "code",
                    "title": "Quick Practice: Build a 2×3 Array & Inspect Attributes",
                    "prompt": "Create a 2D NumPy array with 2 rows and 3 columns (`[[1, 2, 3], [4, 5, 6]]`). Print its `shape` and `ndim`.",
                    "starter_code": "import numpy as np\n\n# Create a 2x3 array and print shape and ndim\n",
                    "expected_output": "(2, 3)\n2",
                    "solution_hint": "Use `arr = np.array([[1, 2, 3], [4, 5, 6]])`, then `print(arr.shape)` and `print(arr.ndim)`.",
                }
            ],
        },
    },
]


NUMPY_MODULE_01_ASSESSMENT = {
    "title": "Module 01 Completed — Knowledge Check & Coding Lab",
    "next_module_slug": "module-02-array-creation",
    "next_module_title": "Continue to Module 02: Array Creation",
    "mcqs": [
        {
            "question": "What does NumPy stand for?",
            "options": ["Numeric Parser", "Numerical Python", "Number Pipeline", "New Python"],
            "correct_index": 1,
            "explanation": "NumPy stands for Numerical Python.",
        },
        {
            "question": "What is the output of `numbers = [10, 20]; print(numbers * 2)` on a Python list?",
            "options": ["[20, 40]", "[10, 20, 10, 20]", "TypeError", "[20 40]"],
            "correct_index": 1,
            "explanation": "Multiplying a Python list by 2 repeats the list elements rather than doubling values.",
        },
        {
            "question": "What is the output of `import numpy as np; print(np.array([10, 20]) * 2)`?",
            "options": ["[10 20 10 20]", "[20 40]", "[10, 20, 2]", "Error"],
            "correct_index": 1,
            "explanation": "NumPy performs vectorized element-wise multiplication: `[20 40]`.",
        },
        {
            "question": "Which command installs NumPy locally using Python's package installer?",
            "options": ["npm install numpy", "pip install numpy", "git install numpy", "apt numpy"],
            "correct_index": 1,
            "explanation": "`pip install numpy` (or `python -m pip install numpy`) installs NumPy.",
        },
        {
            "question": "Which import statement uses the standard Data Science alias for NumPy?",
            "options": ["include numpy as np", "import numpy as np", "using numpy = np", "require numpy"],
            "correct_index": 1,
            "explanation": "`import numpy as np` is the universal standard import convention.",
        },
        {
            "question": "What attribute returns the number of dimensions (axes) of a NumPy `ndarray`?",
            "options": [".shape", ".size", ".ndim", ".dtype"],
            "correct_index": 2,
            "explanation": "`.ndim` returns the number of dimensions (1 for 1D, 2 for 2D, etc.).",
        },
        {
            "question": "For `arr = np.array([[10, 20, 30], [40, 50, 60]])`, what is `arr.shape`?",
            "options": ["(3, 2)", "(6,)", "(2, 3)", "(2, 2)"],
            "correct_index": 2,
            "explanation": "The array has 2 rows and 3 columns, so its shape is `(2, 3)`.",
        },
        {
            "question": "For the same `(2, 3)` array, what does `arr.size` return?",
            "options": ["2", "3", "5", "6"],
            "correct_index": 3,
            "explanation": "`.size` returns the total number of elements: 2 × 3 = 6.",
        },
        {
            "question": "Why are NumPy arrays generally faster and more memory-efficient than Python lists for numerical workloads?",
            "options": [
                "They store heterogeneous strings",
                "They store homogeneous typed values contiguously and run C-compiled vectorized loops",
                "They require internet access",
                "They use JSON internally",
            ],
            "correct_index": 1,
            "explanation": "Contiguous homogeneous memory and compiled C vectorization avoid Python loop and pointer overhead.",
        },
        {
            "question": "Which attribute tells you the data type of elements stored inside an `ndarray`?",
            "options": [".kind", ".dtype", ".typeof", ".format"],
            "correct_index": 1,
            "explanation": "`.dtype` inspects the array's uniform element data type (e.g. `int64`, `float64`).",
        },
    ],
    "coding_challenges": [
        {
            "id": "np-m1-c1",
            "title": "1. Create & Print Student Marks Array",
            "prompt": "Create a 1D NumPy array `marks` with values `[75, 80, 65, 90, 85]` and print it.",
            "starter_code": "import numpy as np\n\n# Create marks array and print it\n",
            "test_code": "assert isinstance(marks, np.ndarray) and list(marks) == [75, 80, 65, 90, 85], 'marks must be np.array([75, 80, 65, 90, 85])'\nprint('PASS: Challenge 1 verified!')",
            "hint": "marks = np.array([75, 80, 65, 90, 85]); print(marks)",
        },
        {
            "id": "np-m1-c2",
            "title": "2. Vectorized Multiplication by 3",
            "prompt": "Create `nums = np.array([2, 4, 6, 8])` and store `nums * 3` in a variable named `scaled`, then print `scaled`.",
            "starter_code": "import numpy as np\n\nnums = np.array([2, 4, 6, 8])\n# Compute scaled\n",
            "test_code": "assert list(scaled) == [6, 12, 18, 24], 'scaled should equal [6, 12, 18, 24]'\nprint('PASS: Challenge 2 verified!')",
            "hint": "scaled = nums * 3; print(scaled)",
        },
        {
            "id": "np-m1-c3",
            "title": "3. Create a 2×3 Matrix",
            "prompt": "Create a 2D NumPy array `matrix` with 2 rows and 3 columns `[[10, 20, 30], [40, 50, 60]]` and print `matrix.shape`.",
            "starter_code": "import numpy as np\n\n# Create 2x3 matrix\n",
            "test_code": "assert isinstance(matrix, np.ndarray) and matrix.shape == (2, 3) and matrix.ndim == 2, 'matrix must have shape (2, 3)'\nprint('PASS: Challenge 3 verified!')",
            "hint": "matrix = np.array([[10, 20, 30], [40, 50, 60]]); print(matrix.shape)",
        },
        {
            "id": "np-m1-c4",
            "title": "4. Inspect ndim, shape, and size",
            "prompt": "Given `data = np.array([[1, 2], [3, 4], [5, 6]])`, store `dims = data.ndim`, `shp = data.shape`, and `total = data.size`, then print all three.",
            "starter_code": "import numpy as np\n\ndata = np.array([[1, 2], [3, 4], [5, 6]])\n# Assign dims, shp, total\n",
            "test_code": "assert dims == 2 and shp == (3, 2) and total == 6, 'Check ndim, shape, and size values'\nprint('PASS: Challenge 4 verified!')",
            "hint": "dims = data.ndim; shp = data.shape; total = data.size",
        },
        {
            "id": "np-m1-c5",
            "title": "5. Float Array & Mean Calculation",
            "prompt": "Create a NumPy array `scores = np.array([10.0, 20.0, 30.0])` and compute `avg = float(np.mean(scores))`. Print `avg`.",
            "starter_code": "import numpy as np\n\n# Create scores array and compute avg\n",
            "test_code": "assert 'float' in str(scores.dtype) and avg == 20.0, 'scores should be float array with avg == 20.0'\nprint('PASS: Challenge 5 verified!')",
            "hint": "scores = np.array([10.0, 20.0, 30.0]); avg = float(np.mean(scores)); print(avg)",
        },
    ],
}
