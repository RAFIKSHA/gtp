"""
Complete 15-Subject Data Science Internship Curriculum (74 Modules / Chapters, 500+ Practical Steps).
Each Subject maps to an InternModule (admin can toggle visibility & reorder sequence),
each Module maps to an InternChapter, and each Topic bullet maps to an InternStep.
"""

from django.utils.text import slugify


# Raw syllabus structure matching the official 15-subject curriculum exactly
DATA_SCIENCE_SYLLABUS = [
    {
        "order_index": 1,
        "title": "SUBJECT 01: Python Programming for Data Science",
        "description": "Master Python setup, core fundamentals, built-in data structures, functional programming, and object-oriented Python for Data Science.",
        "estimated_hours": 18,
        "modules": [
            (
                "Module 01: Python Environment Setup",
                [
                    "Introduction to Python",
                    "Python Installation",
                    "VS Code Installation",
                    "Google Colab Introduction",
                    "Google Colab Interface",
                    "Notebook and Cells",
                    "Code Execution",
                    "Runtime Management",
                    "Installing Python Libraries using pip",
                    "Importing Libraries",
                ],
            ),
            (
                "Module 02: Python Fundamentals",
                [
                    "Variables",
                    "Keywords and Identifiers",
                    "Data Types",
                    "Type Casting",
                    "Input and Output",
                    "Operators",
                    "Conditional Statements",
                    "Loops",
                    "Break, Continue and Pass",
                ],
            ),
            (
                "Module 03: Python Data Structures",
                [
                    "Strings",
                    "Lists",
                    "Tuples",
                    "Sets",
                    "Dictionaries",
                    "Indexing and Slicing",
                    "List Methods",
                    "Dictionary Methods",
                    "Nested Data Structures",
                ],
            ),
            (
                "Module 04: Python Functions",
                [
                    "Function Definition",
                    "Parameters and Arguments",
                    "Return Statement",
                    "Default Arguments",
                    "Keyword Arguments",
                    "Lambda Functions",
                    "Map, Filter and Reduce",
                    "List Comprehension",
                ],
            ),
            (
                "Module 05: Advanced Python",
                [
                    "Object-Oriented Programming",
                    "Classes and Objects",
                    "Inheritance",
                    "Encapsulation",
                    "Polymorphism",
                    "Exception Handling",
                    "File Handling",
                    "Modules and Packages",
                    "Working with CSV and JSON",
                ],
            ),
        ],
    },
    {
        "order_index": 2,
        "title": "SUBJECT 02: Mathematics & Statistics",
        "description": "Build rigorous mathematical intuition across algebra, descriptive statistics, probability theory, statistical distributions, and inferential hypothesis testing.",
        "estimated_hours": 16,
        "modules": [
            (
                "Module 01: Mathematics Fundamentals",
                [
                    "Basic Algebra",
                    "Linear Equations",
                    "Functions",
                    "Logarithms",
                    "Exponents",
                    "Summation",
                    "Matrices and Vectors",
                ],
            ),
            (
                "Module 02: Descriptive Statistics",
                [
                    "Introduction to Statistics",
                    "Population and Sample",
                    "Mean",
                    "Median",
                    "Mode",
                    "Range",
                    "Variance",
                    "Standard Deviation",
                    "Percentiles",
                    "Quartiles",
                    "Interquartile Range",
                ],
            ),
            (
                "Module 03: Probability",
                [
                    "Introduction to Probability",
                    "Basic Probability Rules",
                    "Conditional Probability",
                    "Independent Events",
                    "Dependent Events",
                    "Bayes' Theorem",
                    "Permutation and Combination",
                ],
            ),
            (
                "Module 04: Statistical Distributions",
                [
                    "Normal Distribution",
                    "Binomial Distribution",
                    "Poisson Distribution",
                    "Uniform Distribution",
                    "Skewness",
                    "Kurtosis",
                    "Central Limit Theorem",
                ],
            ),
            (
                "Module 05: Inferential Statistics",
                [
                    "Sampling Techniques",
                    "Sampling Distribution",
                    "Confidence Intervals",
                    "Hypothesis Testing",
                    "Null and Alternative Hypothesis",
                    "P-Value",
                    "Z-Test",
                    "T-Test",
                    "Chi-Square Test",
                    "ANOVA",
                    "Correlation",
                    "Covariance",
                ],
            ),
        ],
    },
    {
        "order_index": 3,
        "title": "SUBJECT 03: NumPy",
        "description": "High-performance numerical computing with NumPy arrays, broadcasting, vectorized math, aggregations, random simulations, and linear algebra.",
        "estimated_hours": 18,
        "modules": [
            (
                "Module 00: Google Colab & Python Environment Setup",
                [
                    "Introduction to Google Colab",
                    "Google Colab Interface",
                    "Notebook Creation",
                    "Code Cells and Text Cells",
                    "Executing Python Code",
                    "Runtime and Execution Management",
                    "Python Local Environment Installation",
                    "Installing Libraries using pip",
                    "Installing NumPy",
                    "Importing Libraries",
                    "File Upload and Download",
                    "Google Drive Integration",
                ],
            ),
            (
                "Module 01: Introduction to NumPy",
                [
                    "What is NumPy?",
                    "Why NumPy?",
                    "Python Lists vs NumPy Arrays",
                    "NumPy Installation",
                    "Importing NumPy",
                    "Understanding ndarray",
                    "Array Attributes",
                ],
            ),
            (
                "Module 02: Array Creation",
                [
                    "Creating Arrays",
                    "Zeros and Ones",
                    "Full Array",
                    "Arange",
                    "Linspace",
                    "Identity Matrix",
                    "Random Arrays",
                    "Multidimensional Arrays",
                ],
            ),
            (
                "Module 03: Array Indexing and Slicing",
                [
                    "One-Dimensional Indexing",
                    "Two-Dimensional Indexing",
                    "Negative Indexing",
                    "Array Slicing",
                    "Boolean Indexing",
                    "Fancy Indexing",
                ],
            ),
            (
                "Module 04: Array Reshaping",
                [
                    "Shape and Size",
                    "Reshape",
                    "Flatten",
                    "Ravel",
                    "Transpose",
                    "Expand Dimensions",
                    "Squeeze",
                    "Concatenate",
                    "Stack and Split",
                ],
            ),
            (
                "Module 05: Mathematical Operations",
                [
                    "Arithmetic Operations",
                    "Addition and Subtraction",
                    "Multiplication and Division",
                    "Power and Modulus",
                    "Universal Functions",
                    "Comparison Operations",
                    "Logical Operations",
                ],
            ),
            (
                "Module 06: Broadcasting",
                [
                    "Introduction to Broadcasting",
                    "Broadcasting Rules",
                    "Scalar Broadcasting",
                    "Array Broadcasting",
                    "Broadcasting with Different Dimensions",
                ],
            ),
            (
                "Module 07: Aggregation Functions",
                [
                    "Sum",
                    "Min and Max",
                    "Mean",
                    "Axis Parameter",
                    "Cumulative Sum",
                    "Product",
                    "Argmin and Argmax",
                ],
            ),
            (
                "Module 08: Statistical Functions",
                [
                    "Median",
                    "Standard Deviation",
                    "Variance",
                    "Percentile",
                    "Quantile",
                    "Correlation",
                    "Covariance",
                ],
            ),
            (
                "Module 09: Random Module",
                [
                    "Random Numbers",
                    "Rand",
                    "Randn",
                    "Randint",
                    "Choice",
                    "Shuffle",
                    "Permutation",
                    "Random Seed",
                    "Probability Simulation",
                ],
            ),
            (
                "Module 10: Linear Algebra Basics",
                [
                    "Matrix Creation",
                    "Matrix Addition",
                    "Matrix Multiplication",
                    "Dot Product",
                    "Transpose",
                    "Determinant",
                    "Inverse",
                    "Eigenvalues and Eigenvectors",
                ],
            ),
        ],
    },
    {
        "order_index": 4,
        "title": "SUBJECT 04: Pandas",
        "description": "Tabular data manipulation using Pandas Series and DataFrames: loading datasets, filtering, cleaning, groupby aggregations, time series, and exporting.",
        "estimated_hours": 16,
        "modules": [
            (
                "Module 01: Introduction to Pandas",
                [
                    "Introduction to Pandas",
                    "Series",
                    "DataFrame",
                    "Pandas Installation",
                    "Importing Pandas",
                    "DataFrame Attributes",
                ],
            ),
            (
                "Module 02: Data Loading and Inspection",
                [
                    "Reading CSV Files",
                    "Reading Excel Files",
                    "Reading JSON Files",
                    "Head and Tail",
                    "Info and Describe",
                    "Shape and Columns",
                    "Data Types",
                ],
            ),
            (
                "Module 03: Data Selection and Filtering",
                [
                    "Column Selection",
                    "Row Selection",
                    "loc and iloc",
                    "Conditional Filtering",
                    "Multiple Conditions",
                    "Sorting Data",
                ],
            ),
            (
                "Module 04: Data Cleaning",
                [
                    "Missing Values",
                    "isnull and notnull",
                    "fillna and dropna",
                    "Duplicate Removal",
                    "Data Type Conversion",
                    "String Operations",
                    "Renaming Columns",
                ],
            ),
            (
                "Module 05: Data Manipulation",
                [
                    "GroupBy",
                    "Aggregation",
                    "Apply and Map",
                    "Merge",
                    "Join",
                    "Concatenate",
                    "Pivot Tables",
                    "Melt",
                    "Data Transformation",
                ],
            ),
            (
                "Module 06: Date and Time Operations",
                [
                    "DateTime Conversion",
                    "Date Extraction",
                    "Date Filtering",
                    "Time Series Indexing",
                    "Resampling",
                ],
            ),
            (
                "Module 07: Exporting Data",
                [
                    "Export CSV",
                    "Export Excel",
                    "Export JSON",
                    "Saving Processed Datasets",
                ],
            ),
        ],
    },
    {
        "order_index": 5,
        "title": "SUBJECT 05: Data Cleaning & Preprocessing",
        "description": "Prepare raw real-world datasets for machine learning with missing value treatment, outlier handling, scaling, encoding, and feature engineering.",
        "estimated_hours": 14,
        "modules": [
            (
                "Module 01: Data Understanding",
                [
                    "Structured and Unstructured Data",
                    "Data Sources",
                    "Data Collection",
                    "Data Quality",
                    "Data Profiling",
                ],
            ),
            (
                "Module 02: Missing Data Treatment",
                [
                    "Types of Missing Data",
                    "Missing Value Detection",
                    "Mean Imputation",
                    "Median Imputation",
                    "Mode Imputation",
                    "Forward and Backward Fill",
                ],
            ),
            (
                "Module 03: Outlier Detection",
                [
                    "Understanding Outliers",
                    "IQR Method",
                    "Z-Score Method",
                    "Boxplot Detection",
                    "Outlier Treatment",
                ],
            ),
            (
                "Module 04: Data Transformation",
                [
                    "Normalization",
                    "Standardization",
                    "Min-Max Scaling",
                    "Robust Scaling",
                    "Encoding Categorical Variables",
                    "Label Encoding",
                    "One-Hot Encoding",
                ],
            ),
            (
                "Module 05: Feature Engineering",
                [
                    "Feature Creation",
                    "Feature Extraction",
                    "Feature Selection",
                    "Binning",
                    "Data Transformation",
                    "Handling Imbalanced Data",
                ],
            ),
        ],
    },
    {
        "order_index": 6,
        "title": "SUBJECT 06: Exploratory Data Analysis (EDA)",
        "description": "Uncover patterns, distributions, correlations, and business insights across univariate, bivariate, multivariate analysis, and real EDA case studies.",
        "estimated_hours": 12,
        "modules": [
            (
                "Module 01: EDA Fundamentals",
                [
                    "What is EDA?",
                    "Importance of EDA",
                    "EDA Workflow",
                    "Dataset Understanding",
                    "Data Exploration",
                ],
            ),
            (
                "Module 02: Univariate Analysis",
                [
                    "Numerical Data Analysis",
                    "Categorical Data Analysis",
                    "Frequency Distribution",
                    "Histograms",
                    "Boxplots",
                ],
            ),
            (
                "Module 03: Bivariate Analysis",
                [
                    "Numerical vs Numerical",
                    "Numerical vs Categorical",
                    "Categorical vs Categorical",
                    "Scatter Analysis",
                    "Correlation Analysis",
                ],
            ),
            (
                "Module 04: Multivariate Analysis",
                [
                    "Multiple Variable Analysis",
                    "Correlation Matrix",
                    "Heatmap",
                    "Pairplot",
                    "Relationship Discovery",
                ],
            ),
            (
                "Module 05: EDA Case Studies",
                [
                    "Student Performance Analysis",
                    "Sales Dataset Analysis",
                    "Customer Behavior Analysis",
                    "Business Insights Generation",
                    "EDA Report Preparation",
                ],
            ),
        ],
    },
    {
        "order_index": 7,
        "title": "SUBJECT 07: Data Visualization",
        "description": "Communicate insights clearly through Matplotlib, Seaborn statistical graphics, custom subplots, and executive storytelling.",
        "estimated_hours": 12,
        "modules": [
            (
                "Module 01: Matplotlib",
                [
                    "Introduction to Matplotlib",
                    "Figure and Axes",
                    "Line Plot",
                    "Bar Chart",
                    "Pie Chart",
                    "Histogram",
                    "Scatter Plot",
                    "Subplots",
                    "Chart Customization",
                ],
            ),
            (
                "Module 02: Seaborn",
                [
                    "Introduction to Seaborn",
                    "Distribution Plot",
                    "Count Plot",
                    "Box Plot",
                    "Violin Plot",
                    "Heatmap",
                    "Pairplot",
                    "Jointplot",
                    "Regression Plot",
                ],
            ),
            (
                "Module 03: Advanced Visualization",
                [
                    "Plot Customization",
                    "Multiple Charts",
                    "Statistical Visualization",
                    "Data Storytelling",
                    "Visual Insights Presentation",
                ],
            ),
        ],
    },
    {
        "order_index": 8,
        "title": "SUBJECT 08: SQL for Data Science",
        "description": "Query relational databases fluently using SQL fundamentals, aggregations, joins, subqueries, CTEs, window functions, and query optimization.",
        "estimated_hours": 14,
        "modules": [
            (
                "Module 01: Database Fundamentals",
                [
                    "Introduction to Databases",
                    "Relational Databases",
                    "Tables and Relationships",
                    "Primary Key",
                    "Foreign Key",
                    "Database Creation",
                ],
            ),
            (
                "Module 02: SQL Fundamentals",
                [
                    "SELECT",
                    "WHERE",
                    "DISTINCT",
                    "ORDER BY",
                    "LIMIT",
                    "INSERT",
                    "UPDATE",
                    "DELETE",
                ],
            ),
            (
                "Module 03: SQL Functions",
                [
                    "Aggregate Functions",
                    "String Functions",
                    "Date Functions",
                    "Mathematical Functions",
                    "CASE Statements",
                ],
            ),
            (
                "Module 04: SQL Grouping and Joins",
                [
                    "GROUP BY",
                    "HAVING",
                    "INNER JOIN",
                    "LEFT JOIN",
                    "RIGHT JOIN",
                    "FULL OUTER JOIN",
                    "SELF JOIN",
                    "CROSS JOIN",
                ],
            ),
            (
                "Module 05: Advanced SQL",
                [
                    "Subqueries",
                    "CTE",
                    "Window Functions",
                    "ROW_NUMBER",
                    "RANK and DENSE_RANK",
                    "LEAD and LAG",
                    "Views",
                    "Indexes",
                    "Query Optimization",
                ],
            ),
        ],
    },
    {
        "order_index": 9,
        "title": "SUBJECT 09: Excel & Power BI",
        "description": "Build business intelligence workflows with Excel formulas, pivot dashboards, Power Query ETL, star-schema data modeling, DAX, and Power BI reports.",
        "estimated_hours": 14,
        "modules": [
            (
                "Module 01: Excel Fundamentals",
                [
                    "Excel Interface",
                    "Rows, Columns and Cells",
                    "Data Entry",
                    "Basic Formulas",
                    "Mathematical Functions",
                    "Logical Functions",
                    "Lookup Functions",
                ],
            ),
            (
                "Module 02: Excel Data Analysis",
                [
                    "Sorting and Filtering",
                    "Conditional Formatting",
                    "Data Validation",
                    "Pivot Tables",
                    "Pivot Charts",
                    "Data Cleaning",
                    "Excel Dashboards",
                ],
            ),
            (
                "Module 03: Power BI Fundamentals",
                [
                    "Introduction to Power BI",
                    "Power BI Desktop Installation",
                    "Power BI Interface",
                    "Importing Data",
                    "Connecting Excel and SQL",
                    "Data Transformation",
                ],
            ),
            (
                "Module 04: Power Query",
                [
                    "Power Query Editor",
                    "Data Cleaning",
                    "Data Transformation",
                    "Merge Queries",
                    "Append Queries",
                ],
            ),
            (
                "Module 05: Data Modeling and DAX",
                [
                    "Relationships",
                    "Data Modeling",
                    "Calculated Columns",
                    "Measures",
                    "DAX Fundamentals",
                    "CALCULATE",
                    "SUMX",
                    "FILTER",
                    "Time Intelligence",
                ],
            ),
            (
                "Module 06: Power BI Dashboards",
                [
                    "Bar and Column Charts",
                    "Line Charts",
                    "Cards and KPIs",
                    "Slicers",
                    "Filters",
                    "Interactive Reports",
                    "Dashboard Publishing",
                ],
            ),
        ],
    },
    {
        "order_index": 10,
        "title": "SUBJECT 10: Machine Learning Fundamentals",
        "description": "Understand core ML workflows with Scikit-learn: train-test splits, model fitting, evaluation metrics, bias-variance tradeoff, and preventing data leakage.",
        "estimated_hours": 14,
        "modules": [
            (
                "Module 01: Introduction to Machine Learning",
                [
                    "What is Machine Learning?",
                    "AI vs ML vs Deep Learning",
                    "Applications of ML",
                    "Types of Machine Learning",
                    "ML Workflow",
                ],
            ),
            (
                "Module 02: ML Development Environment",
                [
                    "Scikit-learn Installation",
                    "Importing Libraries",
                    "Dataset Loading",
                    "Train-Test Split",
                    "Feature and Target Variables",
                ],
            ),
            (
                "Module 03: Model Training Fundamentals",
                [
                    "Training Data",
                    "Testing Data",
                    "Validation Data",
                    "Model Fitting",
                    "Model Prediction",
                    "Model Evaluation",
                ],
            ),
            (
                "Module 04: Model Evaluation",
                [
                    "MAE",
                    "MSE",
                    "RMSE",
                    "R-Squared",
                    "Accuracy",
                    "Precision",
                    "Recall",
                    "F1 Score",
                    "Confusion Matrix",
                    "ROC-AUC",
                ],
            ),
            (
                "Module 05: ML Challenges",
                [
                    "Overfitting",
                    "Underfitting",
                    "Bias and Variance",
                    "Cross Validation",
                    "Data Leakage",
                    "Feature Scaling",
                    "Feature Selection",
                ],
            ),
        ],
    },
    {
        "order_index": 11,
        "title": "SUBJECT 11: Supervised Machine Learning",
        "description": "Implement and compare regression and classification algorithms including Linear/Ridge/Lasso, Logistic Regression, KNN, Trees, Random Forest, SVM, and Naive Bayes.",
        "estimated_hours": 16,
        "modules": [
            (
                "Module 01: Regression Algorithms",
                [
                    "Simple Linear Regression",
                    "Multiple Linear Regression",
                    "Polynomial Regression",
                    "Ridge Regression",
                    "Lasso Regression",
                ],
            ),
            (
                "Module 02: Classification Algorithms",
                [
                    "Logistic Regression",
                    "K-Nearest Neighbors",
                    "Decision Tree",
                    "Random Forest",
                    "Support Vector Machine",
                    "Naive Bayes",
                ],
            ),
            (
                "Module 03: Model Evaluation and Comparison",
                [
                    "Regression Evaluation",
                    "Classification Evaluation",
                    "Model Comparison",
                    "Cross Validation",
                    "Hyperparameter Tuning",
                ],
            ),
        ],
    },
    {
        "order_index": 12,
        "title": "SUBJECT 12: Unsupervised Machine Learning",
        "description": "Discover hidden structure using clustering (K-Means, Hierarchical, DBSCAN), dimensionality reduction (PCA), and association rule mining (Apriori).",
        "estimated_hours": 12,
        "modules": [
            (
                "Module 01: Clustering",
                [
                    "Introduction to Clustering",
                    "K-Means Clustering",
                    "Hierarchical Clustering",
                    "DBSCAN",
                    "Elbow Method",
                    "Silhouette Score",
                ],
            ),
            (
                "Module 02: Dimensionality Reduction",
                [
                    "Introduction to Dimensionality Reduction",
                    "PCA",
                    "Feature Reduction",
                    "Explained Variance",
                    "Visualization of High-Dimensional Data",
                ],
            ),
            (
                "Module 03: Association and Pattern Discovery",
                [
                    "Association Rule Mining",
                    "Apriori Algorithm",
                    "Support",
                    "Confidence",
                    "Lift",
                ],
            ),
        ],
    },
    {
        "order_index": 13,
        "title": "SUBJECT 13: Model Optimization & Deployment",
        "description": "Optimize ML pipelines with GridSearchCV/RandomizedSearchCV, serialize models, build Flask REST APIs, and deploy production ML apps on Render & Streamlit.",
        "estimated_hours": 14,
        "modules": [
            (
                "Module 01: Model Optimization",
                [
                    "Hyperparameter Tuning",
                    "GridSearchCV",
                    "RandomizedSearchCV",
                    "Cross Validation",
                    "Feature Selection",
                    "Pipeline",
                ],
            ),
            (
                "Module 02: Model Saving and Loading",
                [
                    "Pickle",
                    "Joblib",
                    "Model Serialization",
                    "Model Versioning Basics",
                ],
            ),
            (
                "Module 03: Flask API for Machine Learning",
                [
                    "Introduction to Flask",
                    "Creating ML APIs",
                    "GET and POST",
                    "JSON Request and Response",
                    "Integrating ML Models",
                    "Testing with Postman",
                ],
            ),
            (
                "Module 04: Deployment",
                [
                    "Git and GitHub",
                    "Requirements.txt",
                    "Environment Variables",
                    "Render Deployment",
                    "Streamlit Application",
                    "Model Monitoring Fundamentals",
                ],
            ),
        ],
    },
    {
        "order_index": 14,
        "title": "SUBJECT 14: Final Capstone Projects",
        "description": "Apply everything across Beginner, Intermediate, Machine Learning mini-projects, and a complete end-to-end deployed Data Science Capstone Project.",
        "estimated_hours": 24,
        "modules": [
            (
                "Module 01: Beginner Projects",
                [
                    "Student Performance Analysis",
                    "Sales Data Analysis",
                    "COVID-19 Data Analysis",
                ],
            ),
            (
                "Module 02: Intermediate Projects",
                [
                    "E-Commerce Customer Analysis",
                    "Customer Segmentation",
                    "Employee Attrition Analysis",
                    "Power BI Business Dashboard",
                ],
            ),
            (
                "Module 03: Machine Learning Projects",
                [
                    "House Price Prediction",
                    "Loan Approval Prediction",
                    "Customer Churn Prediction",
                    "Spam Detection",
                    "Sales Prediction",
                ],
            ),
            (
                "Module 04: Final End-to-End Project",
                [
                    "Problem Definition",
                    "Dataset Collection",
                    "Data Cleaning",
                    "Exploratory Data Analysis",
                    "Feature Engineering",
                    "Model Development",
                    "Model Evaluation",
                    "Flask API Development",
                    "Frontend Integration",
                    "Deployment",
                    "Documentation",
                    "Final Project Presentation",
                ],
            ),
        ],
    },
    {
        "order_index": 15,
        "title": "SUBJECT 15: Git, GitHub & Professional Practices",
        "description": "Adopt industry engineering standards with Git version control, GitHub PR workflows, clean documentation, testing, portfolio building, and interview readiness.",
        "estimated_hours": 10,
        "modules": [
            (
                "Module 01: Git Fundamentals",
                [
                    "Introduction to Git",
                    "Git Installation",
                    "Git Configuration",
                    "Git Init",
                    "Git Status",
                    "Git Add",
                    "Git Commit",
                    "Git Log",
                ],
            ),
            (
                "Module 02: GitHub",
                [
                    "GitHub Introduction",
                    "Repository Creation",
                    "Git Push and Pull",
                    "Clone Repository",
                    "Branching",
                    "Merging",
                    "Pull Requests",
                    "README Documentation",
                ],
            ),
            (
                "Module 03: Professional Practices",
                [
                    "Project Documentation",
                    "Code Organization",
                    "Debugging",
                    "Testing",
                    "Portfolio Building",
                    "Resume Project Presentation",
                    "Interview Preparation",
                ],
            ),
        ],
    },
]


def _build_step_content(subject_title: str, module_title: str, topic: str) -> dict:
    """
    Generates structured, subject-aware practical content, code snippet, IDE instructions,
    expected output, and common troubleshooting tips for each topic in the syllabus.
    """
    subj_lower = subject_title.lower()
    mod_lower = module_title.lower()
    topic_slug = slugify(topic).replace("-", "_") or "lab"

    if "sql" in subj_lower:
        snippet = {
            "title": f"{topic} — SQL Practice Query",
            "language": "sql",
            "filename": f"{topic_slug}.sql",
            "code": (
                f"-- Practice Lab: {topic}\n"
                f"-- Module: {module_title}\n\n"
                "SELECT\n"
                "    department,\n"
                "    COUNT(*) AS record_count,\n"
                "    ROUND(AVG(score), 2) AS avg_score\n"
                "FROM intern_analytics\n"
                "WHERE status = 'active'\n"
                "GROUP BY department\n"
                "ORDER BY avg_score DESC\n"
                "LIMIT 10;"
            ),
        }
        ide_note = "Run this SQL script inside your PostgreSQL / SQLite client or VS Code SQLTools / DB Browser extension and verify the returned result grid."
        expected = "Query executes with 0 syntax errors and outputs the expected tabular rows matching the topic specification."
        common_err = {
            "error": "syntax error at or near ... / no such table",
            "cause": "Wrong database selected, missing semicolon, or table not yet initialized.",
            "fix": "Confirm you are connected to the practice database and run the schema setup query first.",
        }
    elif "excel" in subj_lower or "power bi" in mod_lower:
        snippet = {
            "title": f"{topic} — Formula / DAX Reference",
            "language": "text",
            "filename": f"{topic_slug}_notes.txt",
            "code": (
                f"# {topic} ({module_title})\n"
                "Excel Sample Formula:\n"
                "=IF(B2>=75, \"Pass\", \"Review\")\n\n"
                "Power BI DAX Sample Measure:\n"
                "Total Revenue = SUMX(Sales, Sales[Quantity] * Sales[UnitPrice])\n"
                "Active Revenue = CALCULATE([Total Revenue], Sales[Status] = \"Completed\")"
            ),
        }
        ide_note = "Open Microsoft Excel or Power BI Desktop alongside VS Code / Antigravity to document your formulas, data model relationships, and dashboard KPIs."
        expected = "Workbook or Power BI report updates cleanly with zero `#REF!` / `#VALUE!` / DAX dependency errors, visible in your screenshot."
        common_err = {
            "error": "#NAME? or Circular Dependency in DAX",
            "cause": "Misspelled function/column name or self-referencing calculated column.",
            "fix": "Verify exact column/table names in single quotes and prefer Measures over Calculated Columns for aggregations.",
        }
    elif "git" in subj_lower or "deployment" in mod_lower:
        snippet = {
            "title": f"{topic} — CLI Workflow",
            "language": "bash",
            "filename": "terminal",
            "code": (
                f"# Practice Lab: {topic}\n"
                "git status\n"
                "git add .\n"
                f"git commit -m \"Complete {topic}\"\n"
                "git log -n 3 --oneline"
            ),
        }
        ide_note = "Open the integrated terminal in VS Code or Antigravity inside your internship repository and execute each command carefully."
        expected = "Terminal prints clean Git/deployment status with your latest commit or live verification output."
        common_err = {
            "error": "fatal: not a git repository (or rejected push)",
            "cause": "Running Git outside the repo directory or remote branch is ahead.",
            "fix": "cd into the project root containing `.git` and run `git pull --rebase origin main` before pushing.",
        }
    elif "numpy" in subj_lower:
        snippet = {
            "title": f"{topic} — NumPy Lab",
            "language": "python",
            "filename": f"{topic_slug}.py",
            "code": (
                f"# {topic} — {module_title}\n"
                "import numpy as np\n\n"
                "arr = np.array([[10, 20, 30], [40, 50, 60]], dtype=np.float64)\n"
                "print(\"Topic:\", " + repr(topic) + ")\n"
                "print(\"Shape:\", arr.shape, \"Dtype:\", arr.dtype)\n"
                "print(\"Mean per column:\", np.mean(arr, axis=0))"
            ),
        }
        ide_note = "Execute in Google Colab or a `.venv` Python script in VS Code / Antigravity (`python " + f"{topic_slug}.py`)."
        expected = "Outputs array shape (2, 3), dtype float64, and computed NumPy results without shape mismatch errors."
        common_err = {
            "error": "ValueError: operands could not be broadcast together",
            "cause": "Incompatible trailing array dimensions during vectorized operation.",
            "fix": "Inspect `arr.shape` and align dimensions using `.reshape(...)` or `np.newaxis`.",
        }
    elif "pandas" in subj_lower or "cleaning" in subj_lower or "eda" in subj_lower:
        snippet = {
            "title": f"{topic} — Pandas / EDA Script",
            "language": "python",
            "filename": f"{topic_slug}.py",
            "code": (
                f"# {topic} — {module_title}\n"
                "import pandas as pd\n\n"
                "df = pd.DataFrame({\n"
                "    \"category\": [\"A\", \"B\", \"A\", \"C\"],\n"
                "    \"value\": [120.0, None, 150.0, 210.0],\n"
                "})\n"
                "df[\"value\"] = df[\"value\"].fillna(df[\"value\"].median())\n"
                "print(df.describe(include=\"all\"))\n"
                "print(df.groupby(\"category\")[\"value\"].mean())"
            ),
        }
        ide_note = "Run inside Google Colab or VS Code / Antigravity Jupyter Notebook / Python script and inspect the DataFrame summary."
        expected = "Clean DataFrame summary printed with zero unhandled NaN warnings."
        common_err = {
            "error": "KeyError or SettingWithCopyWarning",
            "cause": "Accessing a non-existent column name or chained slice assignment.",
            "fix": "Check `df.columns` and always use `df.loc[rows, col] = ...` or `.copy()`.",
        }
    elif "visualization" in subj_lower:
        snippet = {
            "title": f"{topic} — Visualization Script",
            "language": "python",
            "filename": f"{topic_slug}.py",
            "code": (
                f"# {topic} — {module_title}\n"
                "import matplotlib.pyplot as plt\n"
                "import seaborn as sns\n\n"
                "sns.set_theme(style=\"whitegrid\")\n"
                "x = [\"Week 1\", \"Week 2\", \"Week 3\", \"Week 4\"]\n"
                "y = [65, 74, 83, 92]\n"
                "fig, ax = plt.subplots(figsize=(7, 4))\n"
                "sns.lineplot(x=x, y=y, marker=\"o\", ax=ax)\n"
                f"ax.set_title({topic!r})\n"
                "plt.tight_layout()\n"
                "plt.show()"
            ),
        }
        ide_note = "Run in Google Colab or VS Code Interactive Python / Jupyter Notebook so the rendered chart is clearly visible for your screenshot."
        expected = "Crisp labeled chart with title, axes, and gridlines displayed cleanly."
        common_err = {
            "error": "Plot window does not appear in terminal script",
            "cause": "Non-interactive backend or missing `plt.show()` / `plt.savefig()`.",
            "fix": "Use Google Colab / VS Code `.ipynb`, or call `plt.savefig('output.png')` and open the image.",
        }
    elif "machine learning" in subj_lower or "optimization" in subj_lower or "capstone" in subj_lower:
        snippet = {
            "title": f"{topic} — Scikit-learn Workflow",
            "language": "python",
            "filename": f"{topic_slug}.py",
            "code": (
                f"# {topic} — {module_title}\n"
                "from sklearn.model_selection import train_test_split\n"
                "from sklearn.datasets import make_classification\n"
                "from sklearn.linear_model import LogisticRegression\n"
                "from sklearn.metrics import accuracy_score\n\n"
                "X, y = make_classification(n_samples=200, n_features=5, random_state=42)\n"
                "X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)\n"
                "model = LogisticRegression()\n"
                "model.fit(X_train, y_train)\n"
                "preds = model.predict(X_test)\n"
                "print(\"Accuracy:\", round(accuracy_score(y_test, preds), 4))"
            ),
        }
        ide_note = "Implement and test this workflow in VS Code, Antigravity, or Google Colab with `scikit-learn` installed."
        expected = "Model fits without convergence errors and outputs reproducible evaluation metrics on the test split."
        common_err = {
            "error": "Data leakage or ConvergenceWarning",
            "cause": "Fitting scalers/encoders on the entire dataset before `train_test_split`, or unscaled features.",
            "fix": "Always split first, then wrap preprocessing + estimator inside `sklearn.pipeline.Pipeline`.",
        }
    else:
        snippet = {
            "title": f"{topic} — Python Lab",
            "language": "python",
            "filename": f"{topic_slug}.py",
            "code": (
                f"# {topic} — {module_title}\n"
                "def run_lab():\n"
                f"    topic_name = {topic!r}\n"
                "    sample_values = [12, 18, 25, 31, 44]\n"
                "    mean_val = sum(sample_values) / len(sample_values)\n"
                "    print(f\"[{topic_name}] Mean = {mean_val:.2f}\")\n\n"
                "if __name__ == \"__main__\":\n"
                "    run_lab()"
            ),
        }
        ide_note = "Create `" + f"{topic_slug}.py` in VS Code / Antigravity or a cell in Google Colab and run it using your `.venv` Python interpreter."
        expected = f"Clean terminal/notebook output demonstrating `{topic}` logic with zero tracebacks."
        common_err = {
            "error": "ModuleNotFoundError or IndentationError",
            "cause": "Package not installed in the active virtual environment or mixed tabs/spaces.",
            "fix": "Ensure `.venv` is activated (`pip install ...`) and format with consistent 4-space indentation.",
        }

    return {
        "learning_objective": (
            f"Master the core concepts and hands-on workflow of {topic} under {module_title} ({subject_title})."
        ),
        "practical_instructions": (
            f"Study {topic} thoroughly, implement a working practical example in your local VS Code / Antigravity workspace or Google Colab notebook, "
            f"test edge cases, and capture clear screenshot evidence of both your code and execution output."
        ),
        "step_by_step_guide": [
            f"Review the concept notes and requirements for {topic}.",
            f"Create `{snippet['filename']}` (or a dedicated notebook section) in your internship folder.",
            "Write and adapt the starter implementation for this topic with meaningful test inputs.",
            "Execute the code/workflow, verify the output matches expectations, and take a screenshot showing code + output.",
        ],
        "code_snippets": [snippet],
        "ide_instructions": ide_note,
        "expected_output": expected,
        "common_errors": [common_err],
    }


def get_data_science_curriculum_payload() -> list[dict]:
    """Builds the normalized nested list ready for idempotent DB import."""
    subjects_out = []
    for subj in DATA_SCIENCE_SYLLABUS:
        subj_slug = slugify(subj["title"])[:200]
        chapters_out = []
        for ch_idx, (mod_title, topics) in enumerate(subj["modules"], start=1):
            ch_slug = slugify(mod_title)[:200]
            steps_out = []
            for st_idx, topic in enumerate(topics, start=1):
                content = _build_step_content(subj["title"], mod_title, topic)
                steps_out.append(
                    {
                        "order_index": st_idx,
                        "title": topic,
                        "points_reward": 10,
                        **content,
                    }
                )
            chapters_out.append(
                {
                    "order_index": ch_idx,
                    "title": mod_title,
                    "slug": ch_slug,
                    "summary": f"{mod_title} — {len(topics)} practical topics in {subj['title']}.",
                    "steps": steps_out,
                }
            )
        subjects_out.append(
            {
                "order_index": subj["order_index"],
                "title": subj["title"],
                "slug": subj_slug,
                "description": subj["description"],
                "track": "Data Science Internship",
                "estimated_hours": subj["estimated_hours"],
                "chapters": chapters_out,
            }
        )
    return subjects_out
