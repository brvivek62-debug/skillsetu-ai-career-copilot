// Demo student = brief's Case A. Loaded by "Try with a demo student" with no API call.
import type { CareerRec, GapReport, Profile, ProjectIdea, Roadmap, RoadmapWeek, TaskType } from "./types";

const profile: Profile = {
  name: "Aarav Sharma",
  degree: "B.Tech",
  branch: "Computer Science (CSE)",
  year: "2nd year",
  college: "Demo Institute of Technology",
  interests: ["AI", "Problem Solving"],
  skills: [
    { name: "Python", selfLevel: 2 },
    { name: "Basic Maths", selfLevel: 2 },
  ],
  experience: "Beginner",
  goal: "Not sure",
  hoursPerWeek: 10,
  timelineWeeks: 12,
};

const careers: CareerRec[] = [
  {
    role: "AI/ML Engineer",
    fitScore: 86,
    whyYou:
      "You picked AI and Problem Solving as interests and already know some Python, which is the main ML language. As a 2nd-year CSE student you have time to build maths and ML basics before placement season.",
    whatTheyDo:
      "Build and deploy machine-learning models that make predictions or decisions — from cleaning data to training, evaluating and shipping models in apps.",
    coreSkills: ["Python", "Statistics", "Linear Algebra", "ML fundamentals", "scikit-learn", "Git"],
    firstStep: "Spend this week on NumPy basics and revise vectors & matrices for 2 hours.",
    starterProject: "Student marks predictor: predict final exam score from study hours using linear regression.",
  },
  {
    role: "Data Scientist",
    fitScore: 80,
    whyYou:
      "Your Python and Basic Maths are a good base for data analysis, and your Problem Solving interest fits the 'ask a question, find the answer in data' nature of the job.",
    whatTheyDo:
      "Explore data, find patterns, run experiments and explain insights to teams using statistics, visualisations and models.",
    coreSkills: ["Python", "pandas", "Statistics", "SQL", "Data visualisation", "ML fundamentals"],
    firstStep: "Do the Kaggle Learn 'Pandas' micro-course (about 4 hours).",
    starterProject: "Analyse your college's placement data (or a public one) and find which skills link to higher packages.",
  },
  {
    role: "Data Analyst",
    fitScore: 68,
    whyYou:
      "A faster path to an internship: your Python and maths help, and you'd add SQL and Excel/dashboards. Less ML depth than your AI interest suggests, so it's a solid backup.",
    whatTheyDo:
      "Turn business data into reports and dashboards that help teams make decisions, mostly with SQL, spreadsheets and BI tools.",
    coreSkills: ["SQL", "Excel", "Python", "Statistics", "Power BI / Tableau"],
    firstStep: "Learn SQL SELECT, WHERE and GROUP BY on a free SQL practice site.",
    starterProject: "Build a dashboard of your monthly expenses or cricket stats.",
  },
];

const gap: GapReport = {
  role: "AI/ML Engineer",
  readinessScore: 28,
  strengths: ["Python basics", "Comfort with school-level maths", "Strong interest in AI and problem solving"],
  summary:
    "You have a good starting point with Python and basic maths, but core ML skills — statistics, linear algebra and ML fundamentals — are still missing. With 10 hours a week for 12 weeks you can close the biggest gaps and finish one real ML project.",
  keyGap: "Maths for ML (statistics + linear algebra) and ML fundamentals",
  gaps: [
    { skill: "Python", currentLevel: 2, requiredLevel: 4, status: "partial", priority: "high",
      why: "You know the basics, but ML work needs NumPy, pandas and writing clean functions." },
    { skill: "Statistics", currentLevel: 1, requiredLevel: 3, status: "missing", priority: "high",
      why: "Needed to understand data, distributions and how models are evaluated." },
    { skill: "Linear Algebra", currentLevel: 1, requiredLevel: 3, status: "missing", priority: "medium",
      why: "Vectors and matrices are how ML models represent data; your Basic Maths is a good base." },
    { skill: "ML fundamentals", currentLevel: 0, requiredLevel: 3, status: "missing", priority: "high",
      why: "Regression, classification, train/test split and overfitting are the core of the role." },
    { skill: "Data Analysis (pandas)", currentLevel: 0, requiredLevel: 3, status: "missing", priority: "medium",
      why: "Most ML time goes into cleaning and exploring data with pandas." },
    { skill: "Git", currentLevel: 0, requiredLevel: 2, status: "missing", priority: "low",
      why: "Recruiters check your GitHub; you need to push projects there." },
  ],
  nextStep: "Start Phase 1: 4 hours of NumPy practice and 3 hours of vectors & matrices this week.",
};

type T = [title: string, type: TaskType, estHours: number, skill: string, resourceQuery: string];
const W = (week: number, theme: string, tasks: T[]): RoadmapWeek => ({
  week,
  theme,
  tasks: tasks.map(([title, type, estHours, skill, resourceQuery], i) => ({
    id: `demo-w${week}-t${i + 1}`,
    title, type, estHours, skill, resourceQuery,
  })),
});

const roadmap: Roadmap = {
  role: "AI/ML Engineer",
  totalWeeks: 12,
  hoursPerWeek: 10,
  phases: [
    {
      title: "Python + Maths foundations",
      weekStart: 1, weekEnd: 3,
      focus: "Make your Python ML-ready and learn the maths ML is built on.",
      milestone: "Solve 20 NumPy exercises and explain mean, variance and dot product",
      weeks: [
        W(1, "NumPy and vectors", [
          ["NumPy arrays, indexing and broadcasting", "learn", 3, "Python", "numpy tutorial for beginners"],
          ["Vectors, dot product and matrices", "learn", 3, "Linear Algebra", "3blue1brown essence of linear algebra"],
          ["Solve 10 NumPy exercises", "practice", 3, "Python", "numpy exercises for beginners"],
        ]),
        W(2, "Statistics basics", [
          ["Mean, median, variance, standard deviation", "learn", 3, "Statistics", "statistics for data science basics"],
          ["Probability and distributions", "learn", 3, "Statistics", "probability distributions explained simply"],
          ["Compute stats of a dataset in NumPy", "practice", 3, "Statistics", "descriptive statistics numpy"],
        ]),
        W(3, "Git + maths practice", [
          ["Git basics and push your first repo to GitHub", "learn", 2, "Git", "git and github for beginners"],
          ["Matrix multiplication practice", "practice", 3, "Linear Algebra", "matrix multiplication practice problems"],
          ["Finish 10 more NumPy exercises", "practice", 3, "Python", "numpy 100 exercises"],
        ]),
      ],
    },
    {
      title: "Data analysis",
      weekStart: 4, weekEnd: 6,
      focus: "Load, clean, explore and visualise real data with pandas.",
      milestone: "Publish one exploratory data analysis notebook on GitHub",
      weeks: [
        W(4, "pandas basics", [
          ["pandas DataFrames, selection and filtering", "learn", 4, "Data Analysis (pandas)", "kaggle learn pandas"],
          ["Practise groupby and merge", "practice", 4, "Data Analysis (pandas)", "pandas groupby tutorial"],
        ]),
        W(5, "Cleaning and plots", [
          ["Handling missing values and duplicates", "learn", 3, "Data Analysis (pandas)", "pandas data cleaning tutorial"],
          ["Charts with matplotlib and seaborn", "learn", 3, "Data Analysis (pandas)", "matplotlib seaborn tutorial"],
          ["Clean a messy Kaggle dataset", "practice", 3, "Data Analysis (pandas)", "kaggle data cleaning practice"],
        ]),
        W(6, "Mini EDA project", [
          ["EDA on a student performance dataset", "build", 6, "Data Analysis (pandas)", "exploratory data analysis python project"],
          ["Write findings in a README and push to GitHub", "practice", 2, "Git", "how to write a good github readme"],
        ]),
      ],
    },
    {
      title: "Machine learning fundamentals",
      weekStart: 7, weekEnd: 9,
      focus: "Train, evaluate and compare classic ML models with scikit-learn.",
      milestone: "Train 3 models and compare them with the right metrics",
      weeks: [
        W(7, "Regression", [
          ["Linear regression and train/test split", "learn", 3, "ML fundamentals", "linear regression scikit-learn tutorial"],
          ["Gradient descent intuition", "learn", 2, "Linear Algebra", "gradient descent explained simply"],
          ["Predict house prices with linear regression", "practice", 4, "ML fundamentals", "house price prediction scikit-learn"],
        ]),
        W(8, "Classification", [
          ["Logistic regression, decision trees, k-NN", "learn", 4, "ML fundamentals", "classification algorithms scikit-learn"],
          ["Accuracy, precision, recall, confusion matrix", "learn", 2, "Statistics", "confusion matrix precision recall explained"],
          ["Titanic survival prediction", "practice", 3, "ML fundamentals", "kaggle titanic tutorial"],
        ]),
        W(9, "Model quality", [
          ["Overfitting, cross-validation and tuning", "learn", 3, "ML fundamentals", "cross validation hyperparameter tuning sklearn"],
          ["Feature engineering basics", "learn", 2, "Data Analysis (pandas)", "feature engineering for beginners"],
          ["Improve your Titanic model and compare 3 models", "practice", 4, "ML fundamentals", "compare machine learning models python"],
        ]),
      ],
    },
    {
      title: "End-to-end ML project",
      weekStart: 10, weekEnd: 12,
      focus: "Build, deploy and present one complete ML project for your resume.",
      milestone: "Live ML app on GitHub with a README and demo link",
      weeks: [
        W(10, "Build the model", [
          ["Pick a dataset and define the problem", "build", 2, "ML fundamentals", "machine learning project ideas for beginners"],
          ["Clean data and train a model for the student marks predictor", "build", 6, "ML fundamentals", "end to end machine learning project python"],
        ]),
        W(11, "Ship it", [
          ["Wrap the model in a Streamlit app", "build", 5, "Python", "streamlit machine learning app tutorial"],
          ["Deploy on Streamlit Community Cloud", "build", 3, "Git", "deploy streamlit app free"],
        ]),
        W(12, "Present it", [
          ["Write README, add screenshots and a resume bullet", "practice", 3, "Git", "data science portfolio readme"],
          ["Practise explaining your project in 2 minutes", "practice", 2, "ML fundamentals", "how to explain ml project in interview"],
          ["Revise ML basics interview questions", "learn", 3, "ML fundamentals", "machine learning interview questions for freshers"],
        ]),
      ],
    },
  ],
};

const projects: ProjectIdea[] = [
  {
    title: "Student Marks Predictor",
    level: "Beginner",
    problem: "Students can't tell how much extra study time would change their exam score.",
    features: ["Enter study hours, attendance and past marks", "Predict final score", "Show which factor matters most"],
    stack: ["Python", "pandas", "scikit-learn", "Streamlit"],
    skillsCovered: ["ML fundamentals", "Python", "Statistics"],
    estHours: 12,
    steps: ["Collect or download a student performance dataset", "Explore it with pandas", "Train a linear regression model", "Evaluate with R² and MAE", "Build a Streamlit form", "Deploy and write a README"],
    resumeBullet: "Built and deployed a marks-prediction app (Python, scikit-learn, Streamlit) that predicts exam scores with linear regression (R² 0.8) from study habits.",
    whyYou: "Uses your Python, practises the statistics and ML fundamentals you're missing, and is about students — easy to explain in a 2nd-year interview.",
  },
  {
    title: "Placement Data Explorer",
    level: "Intermediate",
    problem: "Juniors don't know which skills and CGPA ranges actually lead to placements.",
    features: ["Clean placement dataset", "Interactive charts by branch and skill", "Placement-chance classifier"],
    stack: ["Python", "pandas", "seaborn", "scikit-learn"],
    skillsCovered: ["Data Analysis (pandas)", "Statistics", "ML fundamentals"],
    estHours: 18,
    steps: ["Find a public campus placement dataset", "Clean and explore it", "Plot key patterns", "Train a logistic regression classifier", "Write insights in a notebook and README"],
    resumeBullet: "Analysed 200+ campus placement records with pandas and trained a logistic-regression classifier (82% accuracy) to predict placement outcomes.",
    whyYou: "Matches your Problem Solving interest and closes your pandas and statistics gaps on a topic every recruiter understands.",
  },
  {
    title: "Handwritten Digit Recogniser Web App",
    level: "Stretch",
    problem: "Show you can take a real neural network from training to a usable app.",
    features: ["Draw a digit on a canvas", "Neural network predicts the digit", "Show confidence for each class"],
    stack: ["Python", "TensorFlow/Keras", "Streamlit"],
    skillsCovered: ["ML fundamentals", "Linear Algebra", "Python"],
    estHours: 20,
    steps: ["Load MNIST", "Train a small neural network", "Evaluate accuracy", "Build a drawing canvas UI", "Deploy and record a short demo"],
    resumeBullet: "Trained a neural network on MNIST (98% test accuracy) and deployed an interactive digit-recognition web app.",
    whyYou: "A step into deep learning for your AI interest once ML basics are done — a strong project to show by your 3rd year.",
  },
];

export const DEMO: {
  profile: Profile;
  careers: CareerRec[];
  selectedRole: string;
  gap: GapReport;
  roadmap: Roadmap;
  projects: ProjectIdea[];
} = {
  profile,
  careers,
  selectedRole: "AI/ML Engineer",
  gap,
  roadmap,
  projects,
};
