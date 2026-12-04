import type { ReviewSubject } from "./review";

/**
 * UPCAT coverage as listed in the owner's review sheets: "UPCAT coverage based on
 * The Maroon Bluebook, 4th edition" (topics and first video), plus the second
 * UPCAT progress tracker the owner shared (another video for 63 topics). Every
 * video was checked on 2026-12-04: title and channel come from YouTube.
 * Generated once from the sheets; edit by hand from here.
 */
export const UPCAT_SUBJECTS: ReviewSubject[] = [
  {
    "key": "math",
    "name": "Mathematics",
    "color": "blue",
    "sections": [
      {
        "key": "arithmetic",
        "name": "Arithmetic",
        "topics": [
          {
            "key": "order-of-operations-pemdas",
            "name": "Order of Operations (PEMDAS)",
            "sources": [
              {
                "url": "https://youtu.be/y_f7c3ztFrI?si=52fR3gHkKF0EI8Cf",
                "title": "Order of Arithmetic Operations: PEMDAS",
                "publisher": "Professor Dave Explains",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=saTBf8AO4Ok",
                "title": "Order of Operations - Made Easy!",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "operations-on-integers",
            "name": "Operations on Integers",
            "sources": [
              {
                "url": "https://youtu.be/4dEIL4F3jA4?feature=shared",
                "title": "OPERATIONS OF INTEGERS | GRADE 6",
                "publisher": "Sheena Doria",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=O6bRgxVRoZ4",
                "title": "How to Add, Subtract, Multiply, and Divide Integers | A Review of Integers | Math with Mr. J",
                "publisher": "Math with Mr. J",
                "kind": "video"
              }
            ]
          },
          {
            "key": "prime-factorization",
            "name": "Prime Factorization",
            "sources": [
              {
                "url": "https://youtu.be/XGbOiYhHY2c?feature=shared",
                "title": "Math Antics - Prime Factorization",
                "publisher": "mathantics",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=KpEyLdXukAA",
                "title": "Prime Factorization Explained!",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "gcf-and-lcm",
            "name": "GCF and LCM",
            "sources": [
              {
                "url": "https://youtu.be/Y7Xav-XAhXs?si=2nm1lay0z1KVmFTm",
                "title": "Least Common Multiples vs. Greatest Common Factors (LCM vs. GCF) | Math with Mr. J",
                "publisher": "Math with Mr. J",
                "kind": "video"
              }
            ]
          },
          {
            "key": "real-and-imaginary-numbers-number-properties",
            "name": "Real and Imaginary Numbers, Number Properties",
            "sources": [
              {
                "url": "https://youtu.be/LAw835fVJ1U?si=FegFJ_2KXfKc2udb",
                "title": "Types of Numbers: Real and Imaginary, Rational and Irrational, Natural and Whole Numbers",
                "publisher": "Team Lyqa",
                "kind": "video"
              }
            ]
          },
          {
            "key": "fractions-and-decimals",
            "name": "Fractions and Decimals",
            "sources": [
              {
                "url": "https://youtu.be/Mst8iZjIpFE?si=KeWcBG2wijQgWapy",
                "title": "Math Antics - Fractions and Decimals",
                "publisher": "mathantics",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=xYZQaRf_Rz8",
                "title": "How To Convert Decimals to Fractions",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "ratio-and-proportion",
            "name": "Ratio and Proportion",
            "sources": [
              {
                "url": "https://youtu.be/JOZSFwuyqok?si=L7eT3KMyuD4YmRYa",
                "title": "Ratio and Proportion Word Problems - Math",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "percentage",
            "name": "Percentage",
            "sources": [
              {
                "url": "https://youtu.be/JeVSmq1Nrpw?si=Jz2g8dkN0GrAf2cb",
                "title": "Math Antics - What Are Percentages?",
                "publisher": "mathantics",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=WYWPuG-8U5Q",
                "title": "Percentages Made Easy!",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "discounts-markups-interest-and-conversions",
            "name": "Discounts, Markups, Interest and Conversions",
            "sources": [
              {
                "url": "https://youtube.com/playlist?list=PLtQqxDEgSqMCJ9UsfsVPcOKSll6RQsCWh&si=YWdZEK5UYsZXnN_z",
                "title": "Discounts and Mark Ups",
                "publisher": "Team Lyqa",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=yqcviyn5wxs&list=PLtQqxDEgSqMCJ9UsfsVPcOKSll6RQsCWh",
                "title": "Missing Discount Rate | Math Word Problem - UPCAT and CSE Review",
                "publisher": "Team Lyqa",
                "kind": "video"
              }
            ]
          },
          {
            "key": "divisibility-rules",
            "name": "Divisibility Rules",
            "sources": [
              {
                "url": "https://youtu.be/f6tHqOmIj1E?si=-w1JikvMVnmVlXfa",
                "title": "Divisibility Rules",
                "publisher": "D!NG",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=gEbpMuPs6Uk&list=PLtQqxDEgSqMCX5YXm8hBD1KVshwQMBcgq",
                "title": "Divisibility Rules: Factoring By 2, 3, 4, 5 [CC] - Speed Math Technique - Civil Service Review",
                "publisher": "Team Lyqa",
                "kind": "video"
              }
            ]
          },
          {
            "key": "consecutive-integers",
            "name": "Consecutive Integers",
            "sources": [
              {
                "url": "https://youtu.be/hPnoxAf60c0?si=2VBgS1OdBhNZkoT7",
                "title": "Consecutive Integers Word Problems - Even & Odd Examples",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          }
        ]
      },
      {
        "key": "geometry",
        "name": "Geometry",
        "topics": [
          {
            "key": "postulates-and-theorems",
            "name": "Postulates and Theorems",
            "sources": [
              {
                "url": "https://youtu.be/dJPi1gAaado?si=VkWb7fJ8pfI6za9Z",
                "title": "MATHEMATICAL SYSTEM || POSTULATES AND THEOREM || GRADE 8 MATHEMATICS Q3",
                "publisher": "WOW MATH",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=F8yukF4oXA0",
                "title": "Postulates and Theorems in Geometry",
                "publisher": "Teacher E",
                "kind": "video"
              }
            ]
          },
          {
            "key": "pythagorean-theorem",
            "name": "Pythagorean Theorem",
            "sources": [
              {
                "url": "https://youtu.be/WqhlG3Vakw8?si=XPR3OCv2iK_JgpGe",
                "title": "Math Antics - The Pythagorean Theorem",
                "publisher": "mathantics",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=d8EA5TxGzcY",
                "title": "Pythagorean Theorem",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "euclidean-geometry",
            "name": "Euclidean Geometry",
            "sources": [
              {
                "url": "https://youtu.be/JHMB_ob89qs?si=QcHRjN2XvCQRuwZi",
                "title": "Basic Euclidean Geometry: Points, Lines, and Planes",
                "publisher": "Professor Dave Explains",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=DHDKaIuUGnA&list=PLU_DCVXL8MyMfSj1cUq05oB6enr8aVRGg",
                "title": "Grade 12 Proportionality Theorem: #1",
                "publisher": "Kevinmathscience",
                "kind": "video"
              }
            ]
          },
          {
            "key": "non-euclidean-geometry",
            "name": "Non-Euclidean Geometry",
            "sources": [
              {
                "url": "https://youtu.be/zQo_S3yNa2w?si=H_yI_C6roJLXE8dK",
                "title": "Non-Euclidean Geometry Explained - Hyperbolica Devlog #1",
                "publisher": "CodeParade",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=Di9Kgr7Bu54",
                "title": "Non-Euclidean Geometry in 2 Minutes",
                "publisher": "2 Minute Expert",
                "kind": "video"
              }
            ]
          },
          {
            "key": "lines-and-angles",
            "name": "Lines and Angles",
            "sources": [
              {
                "url": "https://youtu.be/e4o7X6LyX-I?si=s_qDXnwsc_Utb5YV",
                "title": "Parallel and Perpendicular Lines, Transversals, Alternate Interior Angles, Alternate Exterior Angles",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=DCgCdTUrMZQ",
                "title": "Lines and Angles Class 9",
                "publisher": "Manocha Academy",
                "kind": "video"
              }
            ]
          },
          {
            "key": "polygons",
            "name": "Polygons",
            "sources": [
              {
                "url": "https://youtu.be/E_-3ulbtcLk?si=J3EW3kvbPp_E6T_O",
                "title": "Polygons",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "circles",
            "name": "Circles",
            "sources": [
              {
                "url": "https://youtu.be/Fzaof9cX-PM?si=kjTMzywBDCJQVZTj",
                "title": "Circles In Geometry, Basic Introduction - Circumference, Area, Arc Length, Inscribed Angles & Chords",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "areas-and-volumes",
            "name": "Areas and Volumes",
            "sources": [
              {
                "url": "https://youtu.be/eBAq_caikJ4?si=F7FHh8RmtAkt9JmH",
                "title": "Surface Area and Volume Review (Geometry)",
                "publisher": "Mario's Math Tutoring",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=JnLDmw3bbuw",
                "title": "Area of a Rectangle, Triangle, Circle & Sector, Trapezoid, Square, Parallelogram, Rhombus, Geometry",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "circumference",
            "name": "Circumference",
            "sources": [
              {
                "url": "https://youtu.be/D4nGkWOPb6M?si=KJWuG1D0HYe9uxfF",
                "title": "Circles - Area, Circumference, Radius & Diameter Explained!",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=w_sR3DHzTt0",
                "title": "How To Calculate The Circumference of a Circle",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          }
        ]
      },
      {
        "key": "algebra",
        "name": "Algebra",
        "topics": [
          {
            "key": "set-and-set-notation",
            "name": "Set and Set Notation",
            "sources": [
              {
                "url": "https://youtu.be/82vEUReURYw?si=jIAZbhhignhj4qBv",
                "title": "Introduction to Sets and Set Notation",
                "publisher": "Mathispower4u",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=FLgiccWl434",
                "title": "Set Builder Notation and Roster Method",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "algebraic-expressions",
            "name": "Algebraic Expressions",
            "sources": [
              {
                "url": "https://youtu.be/aR6phzMLuKM?si=0qCgrZ2iETdNDlKR",
                "title": "Simplifying Algebraic Expressions With Parentheses & Variables - Combining Like Terms - Algebra",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "translation-and-simplification",
            "name": "Translation and Simplification",
            "sources": [
              {
                "url": "https://youtu.be/KmuWR_LriQU?si=EiodeKYY1BuVCLKc",
                "title": "TRANSLATING WORDS INTO ALGEBRAIC EXPRESSIONS!",
                "publisher": "Mashup Math",
                "kind": "video"
              }
            ]
          },
          {
            "key": "operations-on-expressions",
            "name": "Operations on Expressions",
            "sources": [
              {
                "url": "https://youtu.be/RBWk90ItLgU?si=ta8Hebq_6-lgpMCD",
                "title": "YouTube video",
                "publisher": "YouTube",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=ZvL9aDGNHqA",
                "title": "Polynomials - Adding, Subtracting, Multiplying and Dividing Algebraic Expressions",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "polynomials",
            "name": "Polynomials",
            "sources": [
              {
                "url": "https://youtu.be/nPPNgin7W7Y?si=yark3uGjHOZhGUaq",
                "title": "Introduction to Polynomials",
                "publisher": "Professor Dave Explains",
                "kind": "video"
              }
            ]
          },
          {
            "key": "special-products",
            "name": "Special Products",
            "sources": [
              {
                "url": "https://youtu.be/hw5DE8HSZk0?si=Aa0om582_LVPIH-4",
                "title": "Polynomial special products: perfect square | Algebra 2 | Khan Academy",
                "publisher": "Khan Academy",
                "kind": "video"
              }
            ]
          },
          {
            "key": "long-division",
            "name": "Long Division",
            "sources": [
              {
                "url": "https://youtu.be/_FSXJmESFmQ?si=126eve4zLE_h_TWd",
                "title": "Long Division With Polynomials - The Easy Way!",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "synthetic-division",
            "name": "Synthetic Division",
            "sources": [
              {
                "url": "https://youtu.be/_FSXJmESFmQ?si=Bv3FiCwYZplxOXBM",
                "title": "Long Division With Polynomials - The Easy Way!",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "linear-equations",
            "name": "Linear Equations",
            "sources": [
              {
                "url": "https://youtu.be/Ft2_QtXAnh8?si=azahN_9MKa6hD6vk",
                "title": "Linear Equations - Algebra",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "quadratic-equations",
            "name": "Quadratic Equations",
            "sources": [
              {
                "url": "https://youtu.be/qeByhTF8WEw?si=lkEKAS4SoYCA79P8",
                "title": "How To Solve Quadratic Equations By Factoring - Quick & Simple! | Algebra Online Course",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "quadratic-standard-form",
            "name": "Quadratic Standard Form",
            "sources": [
              {
                "url": "https://youtu.be/fYxZz05vHmw?si=gVnEIohejlGeD4x8",
                "title": "YouTube video",
                "publisher": "YouTube",
                "kind": "video"
              }
            ]
          },
          {
            "key": "factoring",
            "name": "Factoring",
            "sources": [
              {
                "url": "https://youtu.be/qeByhTF8WEw?si=GV-rQJy3nXeVrBxc",
                "title": "How To Solve Quadratic Equations By Factoring - Quick & Simple! | Algebra Online Course",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "completing-the-square",
            "name": "Completing the Square",
            "sources": [
              {
                "url": "https://youtu.be/2MKigAgPZMQ?si=tCgMBcmFpejk09iW",
                "title": "Solving Quadratic Equations By Completing The Square",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "quadratic-formula",
            "name": "Quadratic Formula",
            "sources": [
              {
                "url": "https://youtu.be/IlNAJl36-10?si=H7GsHLqYz-7oJb-V",
                "title": "How To Solve Quadratic Equations Using The Quadratic Formula",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "sequences",
            "name": "Sequences",
            "sources": [
              {
                "url": "https://youtu.be/Tj89FA-d0f8?si=AUgYlYl7zY6NqE2e",
                "title": "Sequences and Series (Arithmetic & Geometric) Quick Review",
                "publisher": "Mario's Math Tutoring",
                "kind": "video"
              }
            ]
          },
          {
            "key": "arithmetic-sequence",
            "name": "Arithmetic Sequence",
            "sources": [
              {
                "url": "https://youtu.be/XZJdyPkCxuE?si=7zIUFR3ViE6iHThr",
                "title": "Arithmetic Sequences and Arithmetic Series - Basic Introduction",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "geometric-sequence",
            "name": "Geometric Sequence",
            "sources": [
              {
                "url": "https://youtu.be/zRKZ0-kOUZM?si=IHBC8JNN-2RZjw07",
                "title": "Geometric Series and Geometric Sequences - Basic Introduction",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "functions-and-graphs",
            "name": "Functions and Graphs",
            "sources": [
              {
                "url": "https://youtu.be/kvU9sOzT2mk?si=fIBB6Gg6-tiJLJVU",
                "title": "Functions and Graphs | Precalculus",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "evaluation",
            "name": "Evaluation",
            "sources": [
              {
                "url": "https://youtu.be/1BfRY7jcjxc?si=rb_LwHXj9n8x-4vO",
                "title": "Evaluate a Function from a Graph",
                "publisher": "Mathbyfives",
                "kind": "video"
              }
            ]
          },
          {
            "key": "domain-and-range",
            "name": "Domain and Range",
            "sources": [
              {
                "url": "https://youtu.be/KyOQhC8ctxc?si=ltc663HenS3NU8eh",
                "title": "Domain and Range Functions & Graphs - Linear, Quadratic, Rational, Logarithmic & Square Root",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=KirGQOwjBVI",
                "title": "Domain and Range of a Function From a Graph",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "quadratic-function",
            "name": "Quadratic Function",
            "sources": [
              {
                "url": "https://youtu.be/uYNKJWFYh7k?si=Z6z0uNugRqpc0PlX",
                "title": "Graphing Quadratic Functions In Standard Form Using X & Y Intercepts | Algebra",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=S7YFJ3poK44",
                "title": "How To Find The Domain and Range of a Quadratic Function",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "rational-functions",
            "name": "Rational Functions",
            "sources": [
              {
                "url": "https://youtu.be/XE-Z2-F3oWw?si=FHkjSn-Y2_-l-AEb",
                "title": "Graphing Rational Functions With Vertical, Horizontal & Slant Asymptotes, Holes, Domain & Range",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=bWVhwYdSnfk",
                "title": "Graphing Rational Functions Using Transformations With Vertical and Horizontal Asymptotes",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "absolute-value-functions",
            "name": "Absolute Value Functions",
            "sources": [
              {
                "url": "https://youtu.be/ld4UD98yHio?si=EOY147YA1u6_jaid",
                "title": "How To Graph Absolute Value Functions - Domain & Range",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "exponential-functions",
            "name": "Exponential Functions",
            "sources": [
              {
                "url": "https://youtu.be/3G5WluJ7LFA?si=GfDAJ7K6hJlNnhqP",
                "title": "Graphing Exponential Functions With e, Transformations, Domain and Range, Asymptotes, Precalculus",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "logarithmic-functions",
            "name": "Logarithmic Functions",
            "sources": [
              {
                "url": "https://youtu.be/-nptxS9rZNA?si=geBU1b45z8DYuqGm",
                "title": "Graphing Logarithmic Functions",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "radical-functions",
            "name": "Radical Functions",
            "sources": [
              {
                "url": "https://youtu.be/8t9_IXFzH_M?si=vxcv_RthX45e3qRy",
                "title": "How To Graph Radical Functions & Determine The Domain and Range",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=SLV600BpHpE",
                "title": "Graphing Radical Functions Using Transformations & Plotting Points",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "piecewise-functions",
            "name": "Piecewise Functions",
            "sources": [
              {
                "url": "https://youtu.be/Uzw9tsGq2Pw?si=PU1z0ZZRF5S2o7du",
                "title": "Graphing Piecewise Functions - Precalculus",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "shifting-and-stretching",
            "name": "Shifting and Stretching",
            "sources": [
              {
                "url": "https://youtu.be/MkP1LJR2PyM?si=_I3YM2EGZ_1V8l1C",
                "title": "Transforming Algebraic Functions: Shifting, Stretching, and Reflecting",
                "publisher": "Professor Dave Explains",
                "kind": "video"
              }
            ]
          },
          {
            "key": "systems-of-equations",
            "name": "Systems of Equations",
            "sources": [
              {
                "url": "https://youtu.be/oKqtgz2eo-Y?si=I4bDWnKco4iKpR3n",
                "title": "Solving Systems of Equations By Elimination & Substitution With 2 Variables",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "substitution",
            "name": "Substitution",
            "sources": [
              {
                "url": "https://youtu.be/UEia0AnImQ0?si=xQtZr5n_q_x1_rQY",
                "title": "Solving System of Linear Equations by Substitution Method | Solution of System of Equations",
                "publisher": "MATH TEACHER GON",
                "kind": "video"
              }
            ]
          },
          {
            "key": "elimination",
            "name": "Elimination",
            "sources": [
              {
                "url": "https://youtu.be/HL2fDIOMLJ0?si=jrStNMblHsv3qjaq",
                "title": "Elimination Method For Solving Systems of Linear Equations Using Addition and Multiplication, Algebr",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          }
        ]
      },
      {
        "key": "trigonometry",
        "name": "Trigonometry",
        "topics": [
          {
            "key": "unit-circle",
            "name": "Unit Circle",
            "sources": [
              {
                "url": "https://youtu.be/57VrEiEPD1I?si=SpznCu5oF4GSVHcT",
                "title": "The Unit Circle, Basic Introduction, Trigonometry",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=75dMcyCUo2g",
                "title": "The Easiest Way to Memorize the Trigonometric Unit Circle",
                "publisher": "Professor Dave Explains",
                "kind": "video"
              }
            ]
          },
          {
            "key": "trigonometric-ratios",
            "name": "Trigonometric Ratios",
            "sources": [
              {
                "url": "https://youtu.be/9-eHMMpQC2k?si=PIRoahMk5ofTfAwi",
                "title": "Trigonometric Ratios",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "basic-trigonometric-functions",
            "name": "Basic Trigonometric Functions",
            "sources": [
              {
                "url": "https://youtu.be/WvoFgL4P_rw?si=83rMJgtZL4tDXy0u",
                "title": "The Six Trigonometric Functions, Basic Introduction, Trigonometry",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "trigonometric-identities",
            "name": "Trigonometric Identities",
            "sources": [
              {
                "url": "https://youtu.be/m1OitPmkydY?si=mXsqNHjRGmvmZXZr",
                "title": "Trig Identities",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          }
        ]
      },
      {
        "key": "statistics",
        "name": "Statistics",
        "topics": [
          {
            "key": "graphs",
            "name": "Graphs",
            "sources": [
              {
                "url": "https://youtu.be/rllw15xkmUU?si=Fj34we_VtPbfysUt",
                "title": "Understanding Statistical Graphs and when to use them",
                "publisher": "Dr Nic's Maths and Stats",
                "kind": "video"
              }
            ]
          },
          {
            "key": "measures-of-central-tendency",
            "name": "Measures of Central Tendency",
            "sources": [
              {
                "url": "https://youtu.be/zjHfAhcU6kE?si=UCFsR18QSojg5pl5",
                "title": "Mean, Median, and Mode of Grouped Data & Frequency Distribution Tables   Statistics",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=1M6KDrFAYFE",
                "title": "Statistics - Measures of Central Tendency | CSE and UPCAT Review",
                "publisher": "Team Lyqa",
                "kind": "video"
              }
            ]
          },
          {
            "key": "combination-and-permutation",
            "name": "Combination and Permutation",
            "sources": [
              {
                "url": "https://youtu.be/XJnIdRXUi7A?si=wk3lmFecAsl5vfom",
                "title": "Permutations and Combinations Tutorial",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "probability",
            "name": "Probability",
            "sources": [
              {
                "url": "https://youtu.be/SkidyDQuupA?si=WhWMOvYyQwf-gJg8",
                "title": "Introduction to Probability, Basic Overview - Sample Space, & Tree Diagrams",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "key": "science",
    "name": "Science",
    "color": "green",
    "sections": [
      {
        "key": "earth-science",
        "name": "Earth Science",
        "topics": [
          {
            "key": "earths-surface",
            "name": "Earth's Surface",
            "sources": [
              {
                "url": "https://youtu.be/eXiVGEEPQ6c?si=ItzjrQpKmnN-OP-9",
                "title": "Structure Of The Earth | The Dr. Binocs Show | Educational Videos For Kids",
                "publisher": "Peekaboo Kidz",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=IHHFsLPKGLE",
                "title": "Science 1 - The Earth’s Surface | Landforms & Waterforms",
                "publisher": "Teacher Dada",
                "kind": "video"
              }
            ]
          },
          {
            "key": "rocks-and-minerals",
            "name": "Rocks and Minerals",
            "sources": [
              {
                "url": "https://youtu.be/ZkHp_nnU9DY?si=QPJPmjGoO3_FbVuV",
                "title": "Exploring Rocks and Minerals",
                "publisher": "Mike Sammartano",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=CeuYx-AbZdo",
                "title": "Types Of Rocks | The Dr. Binocs Show | Learn Videos For Kids",
                "publisher": "Peekaboo Kidz",
                "kind": "video"
              }
            ]
          },
          {
            "key": "fossils",
            "name": "Fossils",
            "sources": [
              {
                "url": "https://youtu.be/bRuSmxJo_iA?si=wlJxdLll-kW_OMNV",
                "title": "Fossils 101 | National Geographic",
                "publisher": "National Geographic",
                "kind": "video"
              }
            ]
          },
          {
            "key": "plate-tectonics",
            "name": "Plate Tectonics",
            "sources": [
              {
                "url": "https://youtu.be/3yD7jmHcdVc?si=iuc9ZsROJ-e10Tea",
                "title": "Plate Tectonics Explained | Plate Boundaries | Convection Currents",
                "publisher": "2 Minute Classroom",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=kwfNGatxUJI",
                "title": "Plate Tectonics Explained",
                "publisher": "MinuteEarth",
                "kind": "video"
              }
            ]
          },
          {
            "key": "air-weather-and-climate",
            "name": "Air, Weather, and Climate",
            "sources": [
              {
                "url": "https://youtu.be/gLT1J8je5lo?si=3NuVwnoITzFI1ILb",
                "title": "ESS2D - Weather and Climate",
                "publisher": "Bozeman Science",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=YbAWny7FV3w",
                "title": "Weather vs. Climate: Crash Course Kids #28.1",
                "publisher": "Crash Course Kids",
                "kind": "video"
              }
            ]
          },
          {
            "key": "water-on-earth",
            "name": "Water on Earth",
            "sources": [
              {
                "url": "https://youtu.be/TBN3JeTD5V8?si=nBA_n6-iWNdGaMcI",
                "title": "The Earth's Water",
                "publisher": "Geography Realm",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=wZK2xTNzgq8",
                "title": "How Much Water Is on Earth?",
                "publisher": "NASA Space Place",
                "kind": "video"
              }
            ]
          },
          {
            "key": "energy-resources",
            "name": "Energy Resources",
            "sources": [
              {
                "url": "https://youtu.be/AOhQ4gj4Ng8?si=eqgTK0Ayz9kp12Yu",
                "title": "GCSE Physics - Introduction to Energy Sources",
                "publisher": "Cognito",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=N5mHKqcit9I",
                "title": "GCSE Physics - Energy Resources - Renewables & Non-renewables | Uses | Sources of Electricity",
                "publisher": "Cognito",
                "kind": "video"
              }
            ]
          }
        ]
      },
      {
        "key": "astronomy",
        "name": "Astronomy",
        "topics": [
          {
            "key": "origins-of-the-universe",
            "name": "Origins of the Universe",
            "sources": [
              {
                "url": "https://youtu.be/HdPzOWlLrbE?si=eNDYz7ogTdDuc_KO",
                "title": "Origins of the Universe 101 | National Geographic",
                "publisher": "National Geographic",
                "kind": "video"
              }
            ]
          },
          {
            "key": "stars-blackholes-galaxy",
            "name": "Stars, Blackholes, Galaxy",
            "sources": [
              {
                "url": "https://youtu.be/aeWyp2vXxqA?si=Tn2x3aLXYzJ3qlFF",
                "title": "Black Hole Star – The Star That Shouldn't Exist",
                "publisher": "Kurzgesagt – In a Nutshell",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=kOEDG3j1bjs",
                "title": "Black Holes 101 | National Geographic",
                "publisher": "National Geographic",
                "kind": "video"
              }
            ]
          },
          {
            "key": "the-solar-system",
            "name": "The Solar System",
            "sources": [
              {
                "url": "https://youtu.be/libKVRa01L8?si=GR8R6P6hE7qzfu6v",
                "title": "Solar System 101 | National Geographic",
                "publisher": "National Geographic",
                "kind": "video"
              }
            ]
          },
          {
            "key": "rotation-and-revolution",
            "name": "Rotation and Revolution",
            "sources": [
              {
                "url": "https://youtu.be/l64YwNl1wr0?si=eCEws2bz4Z58fy8C",
                "title": "Earth's Rotation & Revolution: Crash Course Kids 8.1",
                "publisher": "Crash Course Kids",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=6SzjlsuyTdk",
                "title": "EARTH'S ROTATION & REVOLUTION | Why Do We Have Seasons? | The Dr Binocs Show | Peekaboo Kidz",
                "publisher": "Peekaboo Kidz",
                "kind": "video"
              }
            ]
          },
          {
            "key": "comets-and-asteroids",
            "name": "Comets and Asteroids",
            "sources": [
              {
                "url": "https://youtu.be/UHK-fbdbwF8?si=dMkERTcpIewhP1W2",
                "title": "Comets, Asteroids, and Meteors | Learn all about what they are made of and how they differ",
                "publisher": "Learn Bright",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=bS3TUj0bnXY",
                "title": "What's The Difference Between Comets, Asteroids, Meteoroids, Meteors & Meteorites?",
                "publisher": "Insane Curiosity",
                "kind": "video"
              }
            ]
          },
          {
            "key": "phases-of-the-moon",
            "name": "Phases of the Moon",
            "sources": [
              {
                "url": "https://youtu.be/AQ5vty8f9Xc?si=-yX4-ktbxuyyx9EZ",
                "title": "Moon Phases: Crash Course Astronomy #4",
                "publisher": "CrashCourse",
                "kind": "video"
              }
            ]
          },
          {
            "key": "solar-and-lunar-eclipse",
            "name": "Solar and Lunar Eclipse",
            "sources": [
              {
                "url": "https://youtu.be/n7tnHPDH5d8?si=Qv4PmSu9OEyPcBEa",
                "title": "Lunar and Solar Eclipse Explained: A Beginner’s Guide to Eclipses",
                "publisher": "Science ABC",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=TKaxDGkOBLo",
                "title": "All About Eclipse | Solar and Lunar Eclipse Explained | Different Phases of the Moon | Dr. Binocs",
                "publisher": "Peekaboo Kidz",
                "kind": "video"
              }
            ]
          }
        ]
      },
      {
        "key": "biology",
        "name": "Biology",
        "topics": [
          {
            "key": "cell-biology",
            "name": "Cell Biology",
            "sources": [
              {
                "url": "https://youtu.be/URUJD5NEXC8?si=HnKCHcVu7wxSFv3i",
                "title": "Biology: Cell Structure I Nucleus Medical Media",
                "publisher": "Nucleus Medical Media",
                "kind": "video"
              }
            ]
          },
          {
            "key": "structure-of-a-cell",
            "name": "Structure of a Cell",
            "sources": [
              {
                "url": "https://youtu.be/vwAJ8ByQH2U?si=TaEzMU2X9v1ZEJzf",
                "title": "Biology - Intro to Cell Structure - Quick Review!",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=URUJD5NEXC8",
                "title": "Biology: Cell Structure I Nucleus Medical Media",
                "publisher": "Nucleus Medical Media",
                "kind": "video"
              }
            ]
          },
          {
            "key": "cellular-respiration",
            "name": "Cellular Respiration",
            "sources": [
              {
                "url": "https://youtu.be/eJ9Zjc-jdys?si=2Ed0Rdne3L_-Hdme",
                "title": "Cellular Respiration (UPDATED)",
                "publisher": "Amoeba Sisters",
                "kind": "video"
              }
            ]
          },
          {
            "key": "photosynthesis",
            "name": "Photosynthesis",
            "sources": [
              {
                "url": "https://youtu.be/CMiPYHNNg28?si=4wkb0sGk5c1NLJH3",
                "title": "Photosynthesis (UPDATED)",
                "publisher": "Amoeba Sisters",
                "kind": "video"
              }
            ]
          },
          {
            "key": "cell-division",
            "name": "Cell Division",
            "sources": [
              {
                "url": "https://youtu.be/XKZhcYetvsc?si=HlSPSts1BfSQo05K",
                "title": "YouTube video",
                "publisher": "YouTube",
                "kind": "video"
              }
            ]
          },
          {
            "key": "genetics",
            "name": "Genetics",
            "sources": [
              {
                "url": "https://youtu.be/Z6O_5Noh4WM?si=dxpZb8ZQGeOWjsb0",
                "title": "Introduction to Genetics - DNA, RNA, Genes, Nucleosides, Nucleotides, Transcription, Translation",
                "publisher": "Medicosis Perfectionalis",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=v8tJGlicgp8",
                "title": "Genetics 101 | National Geographic",
                "publisher": "National Geographic",
                "kind": "video"
              }
            ]
          },
          {
            "key": "mendelian-heredity",
            "name": "Mendelian Heredity",
            "sources": [
              {
                "url": "https://youtu.be/NR3779ef9yQ?si=CLpvBw1rJ6cxBsYk",
                "title": "An Introduction to Mendelian Genetics | Biomolecules | MCAT | Khan Academy",
                "publisher": "khanacademymedicine",
                "kind": "video"
              }
            ]
          },
          {
            "key": "dna",
            "name": "DNA",
            "sources": [
              {
                "url": "https://youtu.be/8kK2zwjRV0M?si=9HYwS8aXMunSzqXE",
                "title": "DNA Structure and Replication: Crash Course Biology #10",
                "publisher": "CrashCourse",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=8m6hHRlKwxY",
                "title": "DNA, Chromosomes, Genes, and Traits: An Intro to Heredity",
                "publisher": "Amoeba Sisters",
                "kind": "video"
              }
            ]
          },
          {
            "key": "central-dogma",
            "name": "Central Dogma",
            "sources": [
              {
                "url": "https://youtu.be/KIvBn6gfRgY?si=ax-bOuZUOx1KWGOz",
                "title": "Central dogma of molecular biology | Chemical processes | MCAT | Khan Academy",
                "publisher": "khanacademymedicine",
                "kind": "video"
              }
            ]
          },
          {
            "key": "mutation",
            "name": "Mutation",
            "sources": [
              {
                "url": "https://youtu.be/MWSAyHvH3tQ?si=ggOtZuZ-wjnWiQuO",
                "title": "Types of Mutations | Changes in the Gene Pool | Genetic Drift | Biology 🧬",
                "publisher": "Medicosis Perfectionalis",
                "kind": "video"
              }
            ]
          },
          {
            "key": "viruses-and-bacteria",
            "name": "Viruses and Bacteria",
            "sources": [
              {
                "url": "https://youtu.be/s-HThHRV4uo?si=SqL_jDcet0TlnaSD",
                "title": "Bacteria and viruses - What is the difference between bacteria and viruses?",
                "publisher": "Healthchanneltv / cherishyourhealthtv",
                "kind": "video"
              }
            ]
          },
          {
            "key": "ecology",
            "name": "Ecology",
            "sources": [
              {
                "url": "https://youtu.be/rNjPI84sApQ?si=5tEMdG6sWMQ9U9eP",
                "title": "Ecological Relationships",
                "publisher": "Amoeba Sisters",
                "kind": "video"
              }
            ]
          },
          {
            "key": "population-growth",
            "name": "Population Growth",
            "sources": [
              {
                "url": "https://youtu.be/gTYpVAfQNg8?si=xqaDaNfFKvxTCAd_",
                "title": "Population Ecology (Life Tables, Age Structure, Population Growth)",
                "publisher": "Professor Dave Explains",
                "kind": "video"
              }
            ]
          },
          {
            "key": "ecosystems",
            "name": "Ecosystems",
            "sources": [
              {
                "url": "https://youtu.be/KQF9WdZrH_c?si=G3dsaRHVHwqm0qwb",
                "title": "What Are Ecosystems? Crash Course Geography #15",
                "publisher": "CrashCourse",
                "kind": "video"
              }
            ]
          },
          {
            "key": "biogeochemical-cycles",
            "name": "Biogeochemical Cycles",
            "sources": [
              {
                "url": "https://youtu.be/Bn41lXKyVWQ?si=Jg25hpV5KkYMHi92",
                "title": "Biogeochemical Cycles",
                "publisher": "Bozeman Science",
                "kind": "video"
              }
            ]
          },
          {
            "key": "biodiversity",
            "name": "Biodiversity",
            "sources": [
              {
                "url": "https://youtu.be/GK_vRtHJZu4?si=602D27GK4A3Qym6S",
                "title": "Why is biodiversity so important? - Kim Preshoff",
                "publisher": "TED-Ed",
                "kind": "video"
              }
            ]
          },
          {
            "key": "taxonomy",
            "name": "Taxonomy",
            "sources": [
              {
                "url": "https://youtu.be/F38BmgPcZ_I?si=M95x9EtleoH7NKHe",
                "title": "Taxonomy: Life's Filing System - Crash Course Biology #19",
                "publisher": "CrashCourse",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=xwFM006dacM",
                "title": "Taxonomy | Classification of Living Organisms",
                "publisher": "MAD GARDEN Science",
                "kind": "video"
              }
            ]
          },
          {
            "key": "human-biology",
            "name": "Human Biology",
            "sources": [
              {
                "url": "https://youtu.be/0JDCViWGn-0?si=PEGG6v91im5Y_Jrb",
                "title": "Human Body Systems Overview (Updated 2024)",
                "publisher": "Amoeba Sisters",
                "kind": "video"
              }
            ]
          },
          {
            "key": "organ-systems",
            "name": "Organ Systems",
            "sources": [
              {
                "url": "https://youtu.be/cQIU0yJ8RBg?si=ikoED3zqOivorpB-",
                "title": "12 Organ Systems | Roles & functions | Easy science lesson",
                "publisher": "Learn Easy Science",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=0JDCViWGn-0",
                "title": "Human Body Systems Overview (Updated 2024)",
                "publisher": "Amoeba Sisters",
                "kind": "video"
              }
            ]
          },
          {
            "key": "muscles",
            "name": "Muscles",
            "sources": [
              {
                "url": "https://youtu.be/VVL-8zr2hk4?si=vmSh5oYt9CKfvOSP",
                "title": "How your muscular system works - Emma Bryce",
                "publisher": "TED-Ed",
                "kind": "video"
              }
            ]
          }
        ]
      },
      {
        "key": "chemistry",
        "name": "Chemistry",
        "topics": [
          {
            "key": "units-and-measurement",
            "name": "Units and Measurement",
            "sources": [
              {
                "url": "https://youtu.be/AVC-426M6V0?si=JpHY_3C_EUi0tSmu",
                "title": "Units Of Measurement | Why Measurements Matter? | The Dr Binocs Show | Peekaboo Kidz",
                "publisher": "Peekaboo Kidz",
                "kind": "video"
              }
            ]
          },
          {
            "key": "states-of-matter",
            "name": "States of Matter",
            "sources": [
              {
                "url": "https://youtu.be/hkBrw2fG75U?si=zbsJtRu_brJBYXGp",
                "title": "GCSE Chemistry - States of Matter & Changing State",
                "publisher": "Cognito",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=MrTxRn9MNWM",
                "title": "States of Matter : Solid Liquid Gas",
                "publisher": "Manocha Academy",
                "kind": "video"
              }
            ]
          },
          {
            "key": "mixtures-and-solutions",
            "name": "Mixtures and Solutions",
            "sources": [
              {
                "url": "https://youtu.be/gPMlkR3ouT4?si=cQfB3uH3Nw_If0wC",
                "title": "What are Mixtures and Solutions? | #steamspirations #steamspiration",
                "publisher": "STEAMspirations",
                "kind": "video"
              }
            ]
          },
          {
            "key": "gas-laws",
            "name": "Gas Laws",
            "sources": [
              {
                "url": "https://youtu.be/BxUS1K7xu30?si=H7GFX5kRBWn1LlHh",
                "title": "The Ideal Gas Law: Crash Course Chemistry #12",
                "publisher": "CrashCourse",
                "kind": "video"
              }
            ]
          },
          {
            "key": "atoms-compounds-ions",
            "name": "Atoms, Compounds, Ions",
            "sources": [
              {
                "url": "https://youtu.be/pSJeMJaCkVU?si=r6Sh8409jZyNXF8v",
                "title": "Elements, Atoms, Molecules, Ions, Ionic and Molecular Compounds, Cations vs Anions, Chemistry",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "elements-and-atoms",
            "name": "Elements and Atoms",
            "sources": [
              {
                "url": "https://youtu.be/IFKnq9QM6_A?si=Nzw07r19EdvVfZXM",
                "title": "Elements and atoms | Atoms, compounds, and ions | Chemistry | Khan Academy",
                "publisher": "Khan Academy",
                "kind": "video"
              }
            ]
          },
          {
            "key": "atomic-structure",
            "name": "Atomic Structure",
            "sources": [
              {
                "url": "https://www.youtube.com/watch?v=OH-aSu-rWgk",
                "title": "Chemistry - Atomic Structure - EXPLAINED!",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "atomic-mass",
            "name": "Atomic Mass",
            "sources": [
              {
                "url": "https://youtu.be/8NuSzMIsir0?si=pWQrUa7_MHSAAnMb",
                "title": "What is Atomic Mass? | Infinity Learn",
                "publisher": "Sri Chaitanya Academy NEET",
                "kind": "video"
              }
            ]
          },
          {
            "key": "mole-avogadros-number-ions-and-ionic-compounds",
            "name": "Mole, Avogadro's Number, Ions and Ionic Compounds",
            "sources": [
              {
                "url": "https://youtu.be/74-X94OP2XI?si=8yrLNV9abWYng-Eg",
                "title": "Avogadro's Number, The Mole, Grams, Atoms, Molar Mass Calculations - Introduction",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "shells-subshells-and-orbitals",
            "name": "Shells, Subshells and Orbitals",
            "sources": [
              {
                "url": "https://youtu.be/UDmrRWeFWwU?si=RuOU94INOoJ2gu6Q",
                "title": "Shells, Subshells, and Orbitals - BIOLOGY/CHEMISTRY EP5",
                "publisher": "Gumball Degree",
                "kind": "video"
              }
            ]
          },
          {
            "key": "periodic-table",
            "name": "Periodic Table",
            "sources": [
              {
                "url": "https://youtu.be/hePb00CqvP0?si=BM27sGn5K0af6bLl",
                "title": "The Periodic Table: Atomic Radius, Ionization Energy, and Electronegativity",
                "publisher": "Professor Dave Explains",
                "kind": "video"
              }
            ]
          },
          {
            "key": "metals-and-nonmetals-families",
            "name": "Metals and Nonmetals Families",
            "sources": [
              {
                "url": "https://youtu.be/Rc2JBp91V7o?si=LahwTM_YPoO_Bt_G",
                "title": "GCSE Chemistry - Metals and Non-Metals",
                "publisher": "Cognito",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=dpyfCuXVSkg",
                "title": "Metals, Nonmetals & Metalloids",
                "publisher": "Ysci",
                "kind": "video"
              }
            ]
          },
          {
            "key": "electronegativity",
            "name": "Electronegativity",
            "sources": [
              {
                "url": "https://youtu.be/c9n2-gkVsaw?si=R5Xq2PQzEQ-lHQey",
                "title": "Electronegativity, Basic Introduction, Periodic Trends - Which Element Is More Electronegative?",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "bonding",
            "name": "Bonding",
            "sources": [
              {
                "url": "https://youtu.be/S_k0kr2eZSQ?si=n2sj9RHuyjRwgWDO",
                "title": "Introduction to Ionic Bonding and Covalent Bonding",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=5gEWOh630b8",
                "title": "Chemical Bonding Explained | Ionic, Covalent and Metallic | GCSE Chemistry",
                "publisher": "Science Workshop",
                "kind": "video"
              }
            ]
          },
          {
            "key": "stoichiometry",
            "name": "Stoichiometry",
            "sources": [
              {
                "url": "https://www.youtube.com/watch?v=UL1jmJaUkaQ",
                "title": "Stoichiometry - Chemistry for Massive Creatures: Crash Course Chemistry #6",
                "publisher": "CrashCourse",
                "kind": "video"
              }
            ]
          },
          {
            "key": "balancing-equations",
            "name": "Balancing Equations",
            "sources": [
              {
                "url": "https://youtu.be/X7ckfeRjjvI?si=7sjK39n3weBsp0I-",
                "title": "Balancing Chemical Equations",
                "publisher": "Professor Dave Explains",
                "kind": "video"
              }
            ]
          },
          {
            "key": "molecular-composition",
            "name": "Molecular Composition",
            "sources": [
              {
                "url": "https://youtu.be/JeSSucG-CVw?si=NoZRLZp-f9bWL89J",
                "title": "Empirical Formula & Molecular Formula Determination From Percent Composition",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "chemical-reactions",
            "name": "Chemical Reactions",
            "sources": [
              {
                "url": "https://youtu.be/AkWYrp8Z5X4?si=VESuGHP_XyIwFnNq",
                "title": "Chemical Reactions",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "organic-chemistry",
            "name": "Organic Chemistry",
            "sources": [
              {
                "url": "https://youtu.be/B_ketdzJtY8?si=SGLF6tTHBYu2zL3W",
                "title": "Organic Chemistry - Basic Introduction",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "carbon-and-hydrocarbon-naming",
            "name": "Carbon and Hydrocarbon Naming",
            "sources": [
              {
                "url": "https://youtu.be/TYU_JluleME?si=teNFoFkrluSgdjOd",
                "title": "IUPAC Nomenclature of Alkanes - Naming Organic Compounds",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          }
        ]
      },
      {
        "key": "physics",
        "name": "Physics",
        "topics": [
          {
            "key": "one-dimensional-motion",
            "name": "One-Dimensional Motion",
            "sources": [
              {
                "url": "https://youtu.be/dHjWVlfNraM?si=Yt1NQy_jkyzBNBb2",
                "title": "Kinematics In One Dimension - Physics",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "displacement-velocity-time",
            "name": "Displacement, Velocity, Time",
            "sources": [
              {
                "url": "https://www.youtube.com/watch?v=-Py2zI29THg",
                "title": "Distance, Displacement, Average Speed, Average Velocity - Physics",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "acceleration",
            "name": "Acceleration",
            "sources": [
              {
                "url": "https://youtu.be/P0UYC8S4kUI?si=T4D3_IJZ7GrApU-7",
                "title": "Physics - Acceleration & Velocity - One Dimensional Motion",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=4dCrkp8qgLU",
                "title": "Position/Velocity/Acceleration Part 1: Definitions",
                "publisher": "Professor Dave Explains",
                "kind": "video"
              }
            ]
          },
          {
            "key": "kinematic-formulas",
            "name": "Kinematic Formulas",
            "sources": [
              {
                "url": "https://youtu.be/ulXdXTkIkAM?si=hOaTlYNbDiJk7g6e",
                "title": "Kinematics Physics Formulas",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=ZsfeyBynO7s",
                "title": "Kinetic Energy Formula | Physics Animation",
                "publisher": "EarthPen",
                "kind": "video"
              }
            ]
          },
          {
            "key": "projectile-motion",
            "name": "Projectile Motion",
            "sources": [
              {
                "url": "https://youtu.be/8NLzuURxFwY?si=9O0XEjos6d0-cMyu",
                "title": "Introduction to Projectile Motion - Formulas and Equations",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=aY8z2qO44WA",
                "title": "Kinematics Part 3: Projectile Motion",
                "publisher": "Professor Dave Explains",
                "kind": "video"
              }
            ]
          },
          {
            "key": "two-dimensional-motion",
            "name": "Two-Dimensional Motion",
            "sources": [
              {
                "url": "https://youtu.be/On5DpeGQ89I?si=HvDuA_705P32iYmz",
                "title": "Two Dimensional Motion Problems - Physics",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "thermodynamics",
            "name": "Thermodynamics",
            "sources": [
              {
                "url": "https://youtu.be/8N1BxHgsoOw?si=auLl-CpRiccak7tj",
                "title": "The Laws of Thermodynamics, Entropy, and Gibbs Free Energy",
                "publisher": "Professor Dave Explains",
                "kind": "video"
              }
            ]
          },
          {
            "key": "temperature",
            "name": "Temperature",
            "sources": [
              {
                "url": "https://youtu.be/6BHbJ_gBOk0?si=rDJYjQrEdVa5X7IS",
                "title": "Temperature: Crash Course Physics #20",
                "publisher": "CrashCourse",
                "kind": "video"
              }
            ]
          },
          {
            "key": "kinetic-theory",
            "name": "Kinetic Theory",
            "sources": [
              {
                "url": "https://youtu.be/iAsP-9m2aH0?si=56LBP3IFzeH_Rm_8",
                "title": "Kinetic Molecular Theory of Gases - Practice Problems",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "ideal-gas-law",
            "name": "Ideal Gas Law",
            "sources": [
              {
                "url": "https://youtu.be/BxUS1K7xu30?si=lmLFMp9Lv_a_suiF",
                "title": "The Ideal Gas Law: Crash Course Chemistry #12",
                "publisher": "CrashCourse",
                "kind": "video"
              }
            ]
          },
          {
            "key": "heat-transfer",
            "name": "Heat Transfer",
            "sources": [
              {
                "url": "https://youtu.be/bRZwzy0xvhM?si=m_RXxk5oHja2FdlF",
                "title": "Heat Transfer - Conduction, Convection, and Radiation",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "laws-of-thermodynamics",
            "name": "Laws of Thermodynamics",
            "sources": [
              {
                "url": "https://youtu.be/Il6ZN6Gd_VQ?si=tTQwVJr0Mo44J6Wr",
                "title": "All Laws of thermodynamics || zeroth law, First law, second law and third law of thermodynamics",
                "publisher": "Rahul Yadav",
                "kind": "video"
              }
            ]
          },
          {
            "key": "force-and-motion",
            "name": "Force and Motion",
            "sources": [
              {
                "url": "https://youtu.be/B6mi1-YoRT4?si=aczBCGM-FOFpI0F8",
                "title": "What is Force? - Part 1| Forces and Motion | Physics | Infinity Learn NEET",
                "publisher": "Sri Chaitanya Academy NEET",
                "kind": "video"
              }
            ]
          },
          {
            "key": "newtons-laws-of-motion",
            "name": "Newton's Laws of Motion",
            "sources": [
              {
                "url": "https://youtu.be/g550H4e5FCY?si=MQJ73EGmqeatLF4g",
                "title": "Newton's Law of Motion - First, Second & Third - Physics",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "normal-force-contact-force",
            "name": "Normal Force, Contact Force",
            "sources": [
              {
                "url": "https://youtu.be/fRQq4_ry9-Q?si=xXATRwCY3QjFvLkQ",
                "title": "Physics - What Is a Normal Force?",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "friction",
            "name": "Friction",
            "sources": [
              {
                "url": "https://youtu.be/fo_pmp5rtzo?si=fDGih1ADnXaOQFaC",
                "title": "Friction: Crash Course Physics #6",
                "publisher": "CrashCourse",
                "kind": "video"
              }
            ]
          },
          {
            "key": "tension",
            "name": "Tension",
            "sources": [
              {
                "url": "https://youtu.be/t2RjGcvNSas?si=fYgxEMWGE5aqMH-m",
                "title": "Intro to Tension Forces - Nerdstudy Physics",
                "publisher": "Nerdstudy",
                "kind": "video"
              }
            ]
          },
          {
            "key": "circular-motion",
            "name": "Circular Motion",
            "sources": [
              {
                "url": "https://www.youtube.com/watch?v=IawY86XveQE",
                "title": "Uniform Circular Motion Formulas and Equations - College Physics",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "uniform-circular-motion",
            "name": "Uniform Circular Motion",
            "sources": [
              {
                "url": "https://youtu.be/SZj6DuB0vvo?si=e_fTD6PUe_5ISuDi",
                "title": "Uniform Circular Motion and Centripetal Force",
                "publisher": "Professor Dave Explains",
                "kind": "video"
              }
            ]
          },
          {
            "key": "centripetal-force",
            "name": "Centripetal Force",
            "sources": [
              {
                "url": "https://youtu.be/SQX22VVmRPs?si=mpSCqbNzBi37BR8v",
                "title": "Physics - What Is a Centripetal Force?",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "energy-and-momentum",
            "name": "Energy and Momentum",
            "sources": [
              {
                "url": "https://youtu.be/nvgBfqVWijQ?si=E44dO9Ekd_oyjp6V",
                "title": "Energy & Momentum: Engineering Science N2",
                "publisher": "24 minute lessons",
                "kind": "video"
              }
            ]
          },
          {
            "key": "potential-and-kinetic-energy",
            "name": "Potential and Kinetic Energy",
            "sources": [
              {
                "url": "https://youtu.be/DyaVgHGssos?si=l9xvXuvBciriQl9-",
                "title": "Kinetic Energy and Potential Energy",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "work-and-power",
            "name": "Work and Power",
            "sources": [
              {
                "url": "https://youtu.be/_MR1Dp8-F8w?si=9yGTb3Hjwa_qYltu",
                "title": "Work, Energy, and Power - Basic Introduction",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "impulse",
            "name": "Impulse",
            "sources": [
              {
                "url": "https://youtu.be/E13h1E_Pc00?si=zGGo5s2U3h7oWFAP",
                "title": "Impulse and Momentum",
                "publisher": "Professor Dave Explains",
                "kind": "video"
              }
            ]
          },
          {
            "key": "conservation-laws",
            "name": "Conservation Laws",
            "sources": [
              {
                "url": "https://youtu.be/Fp7D5D8Bqjc?si=gCQlrmIaSy9VDa1P",
                "title": "Conservation of Momentum Physics Problems - Basic Introduction",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "gravity",
            "name": "Gravity",
            "sources": [
              {
                "url": "https://youtu.be/Ep1jIhHdf2A?si=xbUHlaty2G9EwD3A",
                "title": "Gravity, Universal Gravitation Constant - Gravitational Force Between Earth, Moon & Sun, Physics",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "newtons-laws-of-gravitation",
            "name": "Newton's Laws of Gravitation",
            "sources": [
              {
                "url": "https://youtu.be/kxkFaBG6a-A?si=q3SvQt-n9z9K5V75",
                "title": "Newton's Law of Universal Gravitation",
                "publisher": "Professor Dave Explains",
                "kind": "video"
              }
            ]
          },
          {
            "key": "orbits",
            "name": "Orbits",
            "sources": [
              {
                "url": "https://youtu.be/NFc3oU_wq7I?si=5kFr7b1I3utftsXv",
                "title": "The Orbits Explained - What is LEO, MEO & GEO?",
                "publisher": "Global Invacom Group",
                "kind": "video"
              }
            ]
          },
          {
            "key": "keplers-law",
            "name": "Kepler's Law",
            "sources": [
              {
                "url": "https://youtu.be/Dvoe8Ib5D1o?si=2stpfic_sEzvZ9NV",
                "title": "KEPLER'S LAWS | Physics Animation",
                "publisher": "EarthPen",
                "kind": "video"
              }
            ]
          },
          {
            "key": "geometric-optics",
            "name": "Geometric Optics",
            "sources": [
              {
                "url": "https://youtu.be/Oh4m8Ees-3Q?si=bMc_PuGCQ0ku58pk",
                "title": "Geometric Optics: Crash Course Physics #38",
                "publisher": "CrashCourse",
                "kind": "video"
              }
            ]
          },
          {
            "key": "reflection-and-refraction",
            "name": "Reflection and Refraction",
            "sources": [
              {
                "url": "https://youtu.be/38SyS6zXwe4?si=JyV0B8fmw3_39rV9",
                "title": "Reflection and Refraction | 22.1 General Physics",
                "publisher": "Chad's Prep",
                "kind": "video"
              }
            ]
          },
          {
            "key": "mirrors",
            "name": "Mirrors",
            "sources": [
              {
                "url": "https://youtu.be/vkNF8tb3Guc?si=1ACszrd9C0uQotRG",
                "title": "Concave Mirrors and Convex Mirrors Ray Diagram - Equations / Formulas & Practice Problems",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          },
          {
            "key": "lenses",
            "name": "Lenses",
            "sources": [
              {
                "url": "https://youtu.be/xpcX3B4xE7Q?si=-b_-nOZLmu5GNAdF",
                "title": "GCSE Physics - How Lenses Work",
                "publisher": "Cognito",
                "kind": "video"
              }
            ]
          }
        ]
      },
      {
        "key": "general-science",
        "name": "General Science",
        "topics": [
          {
            "key": "scientific-process-and-method",
            "name": "Scientific Process and Method",
            "sources": [
              {
                "url": "https://youtu.be/yi0hwFDQTSQ?si=kPCt1JKnshAfOJQQ",
                "title": "The Scientific Method: Steps, Examples, Tips, and Exercise",
                "publisher": "Sprouts",
                "kind": "video"
              }
            ]
          },
          {
            "key": "accuracy-and-precision",
            "name": "Accuracy and Precision",
            "sources": [
              {
                "url": "https://youtu.be/0IiHPKAvo7g?si=xbeXIZLULQE0Z_Fu",
                "title": "Accuracy and Precision",
                "publisher": "The Organic Chemistry Tutor",
                "kind": "video"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "key": "reading",
    "name": "Reading Comprehension",
    "color": "amber",
    "sections": [
      {
        "key": "reading-comprehension",
        "name": "Reading comprehension",
        "topics": [
          {
            "key": "poetry",
            "name": "Poetry",
            "sources": [
              {
                "url": "https://youtu.be/JwhouCNq-Fc?si=P4MyFJ9QnXP0FXpR",
                "title": "What makes a poem … a poem? - Melissa Kovacs",
                "publisher": "TED-Ed",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=ImBO35GznsY",
                "title": "The Beginning Poet's Quickstart Guide: 4 Lyrical Principles for Writing Poetry",
                "publisher": "Writing with Andrew",
                "kind": "video"
              }
            ]
          },
          {
            "key": "essays-articles-speeches",
            "name": "Essays, Articles, Speeches",
            "sources": [
              {
                "url": "https://youtu.be/ck4-yIn5TD8?si=5lUlLn9Fp7tkPYfg",
                "title": "How to Write an A+ Analytical Essay (Easy Step by Step Guide)",
                "publisher": "NLW Studio",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=GauwoIz_nHI",
                "title": "What SHOULD You Include in a Letter / Article / Leaflet / Essay / Speech? (AQA Forms of Writing)",
                "publisher": "Mr Bruff",
                "kind": "video"
              }
            ]
          },
          {
            "key": "short-stories",
            "name": "Short Stories",
            "sources": [
              {
                "url": "https://youtu.be/fG1AnmbW1hc?si=YuEVBsdjerMMVpnW",
                "title": "What Is A Short Story?",
                "publisher": "StoryADay",
                "kind": "video"
              }
            ]
          },
          {
            "key": "mythology-and-fable",
            "name": "Mythology and Fable",
            "sources": [
              {
                "url": "https://youtu.be/kpLqEKLrxnc?si=ngW1bc-Tq-7X2OJZ",
                "title": "Differences Between Myths, Legends, Folktales, & Fairytales",
                "publisher": "Irish Myths",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=HeX6CX5LEj0",
                "title": "What Is Myth? Crash Course World Mythology #1",
                "publisher": "CrashCourse",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=afPUwPAy8sQ",
                "title": "What is a Fable?",
                "publisher": "Learn With Me Mrs. Sullivan",
                "kind": "video"
              }
            ]
          },
          {
            "key": "fact-and-opinion",
            "name": "Fact and Opinion",
            "sources": [
              {
                "url": "https://youtu.be/Gs9ZGW_1oMM?si=YrbT75zbsI7JYW0k",
                "title": "Distinguishing fact from opinion",
                "publisher": "Snap Language",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=aGbhJ0aETYs",
                "title": "Fact or Opinion - How can you know which is which?",
                "publisher": "Team Lyqa",
                "kind": "video"
              }
            ]
          },
          {
            "key": "procedures",
            "name": "Procedures",
            "sources": []
          },
          {
            "key": "comic-strips-and-editorial-cartoons",
            "name": "Comic Strips and Editorial Cartoons",
            "sources": []
          },
          {
            "key": "ibat-ibang-uri-ng-panitikan",
            "name": "Iba't Ibang Uri ng Panitikan",
            "sources": [
              {
                "url": "https://youtu.be/ryz4XzqhSy0?si=s7jQCuvYq9cgAVjY",
                "title": "Iba't Ibang Uri ng Panitikan📚",
                "publisher": "IVY JOY'S CORNER (Ivy Ocio - Historillo) ",
                "kind": "video"
              }
            ]
          },
          {
            "key": "bahagi-ng-pananalita",
            "name": "Bahagi ng Pananalita",
            "sources": [
              {
                "url": "https://youtu.be/McRJi9zPwAo?si=wBat3pG9lcu5A_oK",
                "title": "Mga Bahagi ng Pananalita/Parts of Speech",
                "publisher": "Kimi Baguio",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=MbpLuyNxr7k&list=PLfG2kNmC2lCHbcBdvW0mFl8EljikiPvW1",
                "title": "Mga Bahagi ng Pananalita│Lesson for Learning│raaandyj",
                "publisher": "Learn with Raaandyj",
                "kind": "video"
              }
            ]
          },
          {
            "key": "paksa-ng-talata",
            "name": "Paksa ng Talata",
            "sources": [
              {
                "url": "https://youtu.be/JSF8dldPwbQ?si=yFQyWmm06CpZxFv3",
                "title": "FILIPINO-1 Pagbibigay ng Paksa sa Talata o Tula - Week5 Quarter3",
                "publisher": "Teacher Jinky",
                "kind": "video"
              }
            ]
          },
          {
            "key": "sawikain-o-idyoma",
            "name": "Sawikain o Idyoma",
            "sources": [
              {
                "url": "https://youtu.be/1YvDYVIK694?si=WAZXqYw7ZNKjRCrY",
                "title": "MGA SAWIKAIN O IDYOMA / IDIOMS/ KAHULUGAN AT HALIMBAWA",
                "publisher": "REDventure _",
                "kind": "video"
              }
            ]
          },
          {
            "key": "tayutay",
            "name": "Tayutay",
            "sources": [
              {
                "url": "https://youtu.be/U3PyUoRu6yw?si=m9mYkyd3gPO_QjCo",
                "title": "Tayutay | Mga Uri ng Tayutay at Mga Halimbawa | Filipino Aralin- Tayutay Figure of Speech & Example",
                "publisher": "Araling Pilipino",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=q2saMGiDvGk",
                "title": "TAYUTAY:  Uri ng Tayutay at Mga Halimbawa | NoypiTV",
                "publisher": "NoypiTV",
                "kind": "video"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "key": "language",
    "name": "Language Proficiency",
    "color": "violet",
    "sections": [
      {
        "key": "english",
        "name": "English",
        "topics": [
          {
            "key": "parts-of-speech",
            "name": "Parts of Speech",
            "sources": [
              {
                "url": "https://youtu.be/TWIUu3SydAI?si=TmPk_VFXsqB-ssHe",
                "title": "Parts of Speech - English Grammar | UPCAT and CSE Review",
                "publisher": "Team Lyqa",
                "kind": "video"
              }
            ]
          },
          {
            "key": "nouns",
            "name": "Nouns",
            "sources": [
              {
                "url": "https://youtu.be/gES-AewCOAI?si=rzZM9Tl5kFlFzNoJ",
                "title": "NOUNS | Basic English Grammar Course | 5  lessons",
                "publisher": "Shaw English Online",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=6wz2Daf1n8c",
                "title": "Types of Nouns",
                "publisher": "Team Lyqa",
                "kind": "video"
              }
            ]
          },
          {
            "key": "pronouns",
            "name": "Pronouns",
            "sources": [
              {
                "url": "https://youtu.be/acqD-uZGMWc?si=PTtKMR4kOmMmVIYs",
                "title": "The Parts of Speech: PRONOUNS | 8 Types of Pronouns | English Grammar for Beginners",
                "publisher": "Sparkle English",
                "kind": "video"
              }
            ]
          },
          {
            "key": "verbs",
            "name": "Verbs",
            "sources": [
              {
                "url": "https://youtu.be/sCiG6rlk2Bc?si=PjKnd0Aup7pkvJ-N",
                "title": "Learn All English Verb Tenses (Easiest Method)",
                "publisher": "Brian Wiles",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=82jtl7FAPsQ",
                "title": "YouTube video",
                "publisher": "YouTube",
                "kind": "video"
              }
            ]
          },
          {
            "key": "adjectives",
            "name": "Adjectives",
            "sources": [
              {
                "url": "https://youtu.be/LiYxv0vudmc?si=D5w9D6xOfzU4-ZYa",
                "title": "Adjectives – English Grammar Lessons",
                "publisher": "Ellii (formerly ESL Library)",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=hifcUYaACzI",
                "title": "Parts of Speech for Kids: What is an Adjective?",
                "publisher": "Teaching Without Frills",
                "kind": "video"
              }
            ]
          },
          {
            "key": "adverbs",
            "name": "Adverbs",
            "sources": [
              {
                "url": "https://youtu.be/94aFcx6oliY?si=w2Jn_vA-ZjEiKfr5",
                "title": "Parts of Speech for Kids: What is an Adverb?",
                "publisher": "Teaching Without Frills",
                "kind": "video"
              }
            ]
          },
          {
            "key": "prepositions",
            "name": "Prepositions",
            "sources": [
              {
                "url": "https://youtu.be/8t4JKCvdLNE?si=Kw2pEZUAUd2ELnfu",
                "title": "10 EASY Grammar Rules For PREPOSITIONS (in, at, on, to, for, etc.)",
                "publisher": "linguamarina",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=XyQQMj0152Q",
                "title": "(ENGLISH) What is a Preposition? | #iQuestionPH",
                "publisher": "iQuestion PH",
                "kind": "video"
              }
            ]
          },
          {
            "key": "conjunctions",
            "name": "Conjunctions",
            "sources": [
              {
                "url": "https://youtu.be/3qbfcHiUrcI?si=s1HYPESWvA7XM4iq",
                "title": "Conjunctions – English Grammar Lessons",
                "publisher": "Ellii (formerly ESL Library)",
                "kind": "video"
              }
            ]
          },
          {
            "key": "interjections",
            "name": "Interjections",
            "sources": [
              {
                "url": "https://youtu.be/7zDPo2OGRrY?si=IguxICI-em3EztyH",
                "title": "Interjections: Definition and Types | The Parts of Speech in English Grammar",
                "publisher": "Sparkle English",
                "kind": "video"
              }
            ]
          },
          {
            "key": "determiners",
            "name": "Determiners",
            "sources": [
              {
                "url": "https://youtu.be/pcYrmHrtLRY?si=vmuHnqEowSNO4b3K",
                "title": "Determiners: Articles, Demonstratives, Quantifiers & Possessives | EasyTeaching",
                "publisher": "EasyTeaching",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=WwYEeRzPnsY",
                "title": "Determiners In English Grammar With Examples | Quantifiers | Determiners - Complete Chapter|ChetChat",
                "publisher": "ChetChat",
                "kind": "video"
              }
            ]
          }
        ]
      },
      {
        "key": "agreement",
        "name": "Agreement",
        "topics": [
          {
            "key": "subject-verb",
            "name": "Subject-Verb",
            "sources": [
              {
                "url": "https://youtu.be/LfJPA8GwTdk?si=vWik2nrZB0l2cgJW",
                "title": "Subject Verb Agreement  |  English Lesson  |  Common Grammar Mistakes",
                "publisher": "mmmEnglish",
                "kind": "video"
              }
            ]
          },
          {
            "key": "pronoun-antecedent",
            "name": "Pronoun-Antecedent",
            "sources": [
              {
                "url": "https://youtu.be/j9kIACViG60?si=-ZEirtmc1bodohA-",
                "title": "Pronoun-antecedent agreement | Syntax | Khan Academy",
                "publisher": "Khan Academy",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=A9zHVXmRqiA",
                "title": "Which PRONOUN should I use? | Pronoun-Antecedent Agreement",
                "publisher": "Team Lyqa",
                "kind": "video"
              }
            ]
          },
          {
            "key": "phrases-and-clauses",
            "name": "Phrases and Clauses",
            "sources": [
              {
                "url": "https://youtu.be/49EsnvxVQec?si=OvSB4iaRuiACFFk-",
                "title": "Phrases and clauses | Syntax | Khan Academy",
                "publisher": "Khan Academy",
                "kind": "video"
              }
            ]
          },
          {
            "key": "sentences",
            "name": "Sentences",
            "sources": [
              {
                "url": "https://youtu.be/jOw5a1rUx2I?si=QvMyMFO46hQy7CVp",
                "title": "phrases, clauses, sentences",
                "publisher": "Teacher Aya EducaToon",
                "kind": "video"
              }
            ]
          },
          {
            "key": "main-parts-of-the-sentence",
            "name": "Main Parts of the Sentence",
            "sources": [
              {
                "url": "https://www.youtube.com/watch?v=Dp0jrAOUZxM",
                "title": "(ENGLISH) What are the Parts of a Sentence? | #iQuestionPH",
                "publisher": "iQuestion PH",
                "kind": "video"
              }
            ]
          },
          {
            "key": "complements",
            "name": "Complements",
            "sources": [
              {
                "url": "https://youtu.be/YosEsGCRbeo?si=zH_o6Oao-uc4i9Bh",
                "title": "Subject Complements",
                "publisher": "Teacher Brock",
                "kind": "video"
              }
            ]
          },
          {
            "key": "basic-sentence-patterns",
            "name": "Basic Sentence Patterns",
            "sources": [
              {
                "url": "https://youtu.be/dZ4uFl2kusY?si=wyEE-Xh7tWTOvUlw",
                "title": "The Five Basic Sentence Patterns in English",
                "publisher": "Xandra's English TV",
                "kind": "video"
              }
            ]
          },
          {
            "key": "basic-sentence-structures",
            "name": "Basic Sentence Structures",
            "sources": [
              {
                "url": "https://youtu.be/zZslAVsBBGE?si=izox7vTv_OMGwsxW",
                "title": "4 Sentence Structures You Must Know | Easy Explanation | Learn with Examples",
                "publisher": "EverydayEnglish",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=gKGpjcPjS18",
                "title": "How to Construct Simple Sentences | CSE and UPCAT Review",
                "publisher": "Team Lyqa",
                "kind": "video"
              }
            ]
          }
        ]
      },
      {
        "key": "error-identification",
        "name": "Error Identification",
        "topics": [
          {
            "key": "parallelism",
            "name": "Parallelism",
            "sources": [
              {
                "url": "https://youtu.be/_AeYYtvVacA?si=b3uedanbhrCP-t6_",
                "title": "Parallelism: Identifying Errors | Sentence Correction",
                "publisher": "Team Lyqa",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=fojkyh3qfHI",
                "title": "PARALLEL STRUCTURE | English Lesson",
                "publisher": "Kevin Spaans",
                "kind": "video"
              }
            ]
          },
          {
            "key": "redundancy",
            "name": "Redundancy",
            "sources": [
              {
                "url": "https://youtu.be/HdesBBnXvC4?si=8X-hDmQXO57qkoHX",
                "title": "Redundancy Error - Sentence Correction Tips - CSE and UPCAT Review",
                "publisher": "Team Lyqa",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=euyF3-7ehw0",
                "title": "What is \"Redundancy\"?",
                "publisher": "Webronaq",
                "kind": "video"
              }
            ]
          },
          {
            "key": "double-negatives",
            "name": "Double Negatives",
            "sources": [
              {
                "url": "https://youtu.be/3u405eiJiEU?si=-5gnJq1Wrm8Sy6yq",
                "title": "Double Negatives - Sentence Correction Tips - CSE and UPCAT Review",
                "publisher": "Team Lyqa",
                "kind": "video"
              }
            ]
          },
          {
            "key": "misplaced-modifiers",
            "name": "Misplaced Modifiers",
            "sources": [
              {
                "url": "https://youtu.be/M6AzQ99bYO8?si=DS7hKMefqKFKKBcb",
                "title": "DANGLING & MISPLACED MODIFIERS | English Lesson",
                "publisher": "Kevin Spaans",
                "kind": "video"
              },
              {
                "url": "https://www.youtube.com/watch?v=Qu5pvwL9u4Q",
                "title": "Writing - Misplaced Modifiers",
                "publisher": "Adam’s English Lessons · engVid",
                "kind": "video"
              }
            ]
          },
          {
            "key": "special-cases-of-agreement",
            "name": "Special Cases of Agreement",
            "sources": [
              {
                "url": "https://www.youtube.com/watch?v=VkNM8O3SxFQ",
                "title": "Special Rules in Subject and Verb Agreement | Charlene's TV",
                "publisher": "Charlene's TV",
                "kind": "video"
              }
            ]
          },
          {
            "key": "spelling",
            "name": "Spelling",
            "sources": []
          },
          {
            "key": "vocabulary",
            "name": "Vocabulary",
            "sources": []
          },
          {
            "key": "context-clues",
            "name": "Context Clues",
            "sources": [
              {
                "url": "https://youtu.be/CyK01USxdg0?si=W6OUx_hzta3dh0Ks",
                "title": "Context Clues | Award Winning Context Clues Teaching Video | Comprehension & Reading Strategies",
                "publisher": "GrammarSongs by Melissa",
                "kind": "video"
              }
            ]
          },
          {
            "key": "etymology",
            "name": "Etymology",
            "sources": []
          }
        ]
      },
      {
        "key": "tagalog",
        "name": "Tagalog",
        "topics": [
          {
            "key": "bahagi-ng-pananalita",
            "name": "Bahagi ng Pananalita",
            "sources": [
              {
                "url": "https://youtu.be/McRJi9zPwAo?si=iIUYPq2b6QdZ4dOr",
                "title": "Mga Bahagi ng Pananalita/Parts of Speech",
                "publisher": "Kimi Baguio",
                "kind": "video"
              }
            ]
          },
          {
            "key": "pangngalan",
            "name": "Pangngalan",
            "sources": [
              {
                "url": "https://youtu.be/IeEhlEg6vw8?si=6mLBHvez3iUDKaME",
                "title": "(FILIPINO) Ano ang Pangngalan? | #iQuestionPH",
                "publisher": "iQuestion PH",
                "kind": "video"
              }
            ]
          },
          {
            "key": "panghalip",
            "name": "Panghalip",
            "sources": [
              {
                "url": "https://youtu.be/szijHANwXck?si=k3IwkYdm0MZmBKFT",
                "title": "PANGHALIP",
                "publisher": "Sarzkie",
                "kind": "video"
              }
            ]
          },
          {
            "key": "pandiwa",
            "name": "Pandiwa",
            "sources": [
              {
                "url": "https://youtu.be/zKJs89iwGkQ?si=tcROvSlGphQPb0DN",
                "title": "Pandiwa | Salitang Kilos o galaw",
                "publisher": "MPs Files",
                "kind": "video"
              }
            ]
          },
          {
            "key": "pang-uri",
            "name": "Pang-uri",
            "sources": [
              {
                "url": "https://youtu.be/LK0W24xEBhs?si=T6VK6GYibFCVpf_p",
                "title": "Ano ang PANG-URI?",
                "publisher": "Teacher ANNE ALFARO",
                "kind": "video"
              }
            ]
          },
          {
            "key": "pang-abay",
            "name": "Pang-abay",
            "sources": [
              {
                "url": "https://youtu.be/lFzELEBpfw8?si=fqxLi7hqZnJmfYYi",
                "title": "PANG-ABAY ⅼ️ Pamaraan, Pamanahon, Panlunan",
                "publisher": "Lalaine A. (LARAWANG DIWA)",
                "kind": "video"
              }
            ]
          },
          {
            "key": "pang-ukol",
            "name": "Pang-ukol",
            "sources": [
              {
                "url": "https://youtu.be/tKuzoYN5vmk?si=Q7pvkt8pt4M-0t49",
                "title": "ANO ANG PANG-UKOL | HALIMBAWA NG MGA PANG-UKOL | FILIPINO 3 |",
                "publisher": "@jeanskiechannel",
                "kind": "video"
              }
            ]
          },
          {
            "key": "pangatnig",
            "name": "Pangatnig",
            "sources": [
              {
                "url": "https://youtu.be/VOXBoQkH9Ms?si=8XQffPOweZlAr68B",
                "title": "(FILIPINO) Ano ang Pangatnig? | #iQuestionPH",
                "publisher": "iQuestion PH",
                "kind": "video"
              }
            ]
          },
          {
            "key": "padamdam",
            "name": "Padamdam",
            "sources": [
              {
                "url": "https://youtu.be/5Skp5Dbv30g?si=vTWLVipb1D3ENFlF",
                "title": "Filipino - Pangungusap na Padamdam",
                "publisher": "Teacher Claridad",
                "kind": "video"
              }
            ]
          },
          {
            "key": "pantukoy",
            "name": "Pantukoy",
            "sources": [
              {
                "url": "https://youtu.be/ilGsgrFHSF8?si=pwol7nycVYrTEigH",
                "title": "💟 (FILIPINO) Ano ang Pantukoy? | #iQuestionPH",
                "publisher": "iQuestion PH",
                "kind": "video"
              }
            ]
          }
        ]
      }
    ]
  }
];
