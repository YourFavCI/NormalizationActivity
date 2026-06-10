import React, { useState, useEffect } from 'react';
import { Book, LifeBuoy, Lock, CheckCircle, PlayCircle, ShieldAlert, ArrowRight, AlertTriangle, Database, Target, Timer, Wrench } from 'lucide-react';

const ROOM_DATA = [
  { id: 1, name: "Baseline Diagnostics", desc: "What & Why", req: 0 },
  { id: 2, name: "Definitions & Terminology", desc: "Definitions & Links", req: 0 },
  { id: 3, name: "Hierarchy of Normal Forms", desc: "NF Hierarchy", req: 0 },
  { id: 4, name: "The Plurality Defect", desc: "1NF Diagnosis", req: 80 },
  { id: 5, name: "Composite Realignment", desc: "2NF Diagnosis", req: 80 },
  { id: 6, name: "Non-Key Interference", desc: "3NF Diagnosis", req: 80 },
  { id: 7, name: "The Determinant Anomaly", desc: "BCNF Diagnosis", req: 85 },
  { id: 8, name: "The Classification Protocol", desc: "Rapid Fire Audit", req: 85 },
  { id: 9, name: "Schema Proposal Analysis", desc: "Schema Rebuild", req: 90 },
  { id: 10, name: "The Final Audit", desc: "ERD Capstone", req: 90 },
];

// ==========================================
// REUSABLE UI COMPONENTS
// ==========================================
const RoomContainer = ({ title, subtitle, children, maxWidth = "max-w-4xl" }) => (
  <div className="w-full flex-1 flex flex-col items-center p-4 sm:p-8 bg-slate-900 text-slate-100 overflow-y-auto">
    <div className={`${maxWidth} w-full`}>
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-blue-400">{title}</h2>
        <p className="text-slate-400">{subtitle}</p>
      </div>
      {children}
    </div>
  </div>
);

const AIAuditor = ({ message }) => {
  if (!message) return null;
  return (
    <div className="bg-slate-800 border-l-4 border-amber-400 p-4 rounded-r-lg shadow-lg flex gap-4 items-start mb-6 animate-fade-in relative z-30">
      <Database className="text-amber-400 shrink-0 mt-1" />
      <div className="text-slate-200 text-lg leading-relaxed">{message}</div>
    </div>
  );
};

const TaskBanner = ({ children }) => (
  <div className="mb-6 p-4 bg-blue-900/30 border border-blue-500 rounded-lg text-blue-100 flex items-start gap-3 shadow-lg animate-fade-in">
    <Target className="shrink-0 text-blue-400 mt-1" size={20} />
    <div className="flex-1">{children}</div>
  </div>
);

const MCQButton = ({ onClick, children }) => (
  <button 
    onClick={onClick} 
    className="p-4 bg-slate-700 hover:bg-slate-600 rounded-lg text-left transition-colors border border-slate-600 w-full"
  >
    {children}
  </button>
);

const ActionButton = ({ onClick, variant = "primary", icon: Icon, children }) => {
  const baseStyle = "w-full py-4 font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer mt-4";
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]",
    success: "bg-green-500 hover:bg-green-400 text-slate-900 px-8 text-lg"
  };
  return (
    <button onClick={onClick} className={`${baseStyle} ${variants[variant]}`}>
      {children} {Icon && <Icon size={20} />}
    </button>
  );
};

// ==========================================
// SIDE QUEST QUESTION BANKS
// ==========================================
const ROOM_4_BANK = [
  {
    q: "What is the defining characteristic of a Primary Key?",
    options: [
      { text: "It must be a string of text.", isCorrect: false, exp: "A primary key can be any data type (numbers, strings, etc.) as long as it is unique." },
      { text: "It must be unique and non-null for every record.", isCorrect: true, exp: "Correct! To reliably identify a specific row, the key cannot be duplicated and cannot be blank." },
      { text: "It must be the first column in the table.", isCorrect: false, exp: "Column order does not dictate what serves as the primary key." },
      { text: "It must change whenever the data is updated.", isCorrect: false, exp: "Primary keys should rarely, if ever, change. They are permanent identifiers." }
    ]
  },
  {
    q: "If a table has multiple columns (or combinations) that could uniquely identify a row, what are they called?",
    options: [
      { text: "Potential Keys", isCorrect: false, exp: "While descriptive, the formal relational database term is 'Candidate Key'." },
      { text: "Candidate Keys", isCorrect: true, exp: "Correct! They are all 'candidates' to become the chosen Primary Key." },
      { text: "Foreign Keys", isCorrect: false, exp: "Foreign keys are used to link data to the primary key of another table." },
      { text: "Duplicate Keys", isCorrect: false, exp: "If they are unique identifiers, they cannot be duplicates." }
    ]
  },
  {
    q: "What is a 'Composite Primary Key'?",
    options: [
      { text: "A key made up of two or more columns combined to ensure uniqueness.", isCorrect: true, exp: "Correct! When one column isn't enough, we combine multiple columns to form a unique identifier." },
      { text: "A key that is generated automatically by the database.", isCorrect: false, exp: "That is called a surrogate key (like an auto-incrementing ID)." },
      { text: "A key that only contains numbers.", isCorrect: false, exp: "Data type does not determine whether a key is composite." },
      { text: "A key that links to another table.", isCorrect: false, exp: "That is the definition of a Foreign Key." }
    ]
  },
  {
    q: "Why is it critical to identify all Candidate Keys before normalizing?",
    options: [
      { text: "To make the table look professional.", isCorrect: false, exp: "Normalization is about structural integrity, not aesthetics." },
      { text: "Because normalization rules regarding dependencies rely on which attributes are keys.", isCorrect: true, exp: "Correct! You can't figure out if a non-key attribute depends on a key if you don't know what the keys are!" },
      { text: "It helps the database run faster on older computers.", isCorrect: false, exp: "While normalization can affect performance, identifying keys is fundamentally about applying structural rules correctly." },
      { text: "It is only required for BCNF, not for 1NF.", isCorrect: false, exp: "Even 2NF and 3NF require you to understand your primary and candidate keys." }
    ]
  },
  {
    q: "If a table has only one column that identifies every row, what type of key is it?",
    options: [
      { text: "A Simple Primary Key.", isCorrect: true, exp: "Correct! A key consisting of exactly one attribute is known as a simple key." },
      { text: "A Composite Primary Key.", isCorrect: false, exp: "A composite key requires two or more columns." },
      { text: "A Transitive Key.", isCorrect: false, exp: "There is no such thing as a 'transitive key', only transitive dependencies." },
      { text: "A Multivalued Key.", isCorrect: false, exp: "Keys should uniquely identify a row; a multivalued attribute holds lists of data." }
    ]
  },
  {
    q: "What is the technical term for a column that stores multiple values (like a list of items)?",
    options: [
      { text: "Atomic attribute.", isCorrect: false, exp: "Atomic means it CANNOT be broken down. It holds only one value." },
      { text: "Plural attribute or repeating group.", isCorrect: true, exp: "Correct! Storing multiple items in one cell creates a repeating group, violating 1NF." },
      { text: "Foreign attribute.", isCorrect: false, exp: "This is not a standard database term." },
      { text: "Normalized attribute.", isCorrect: false, exp: "Multiple values in one cell is the exact opposite of normalized data." }
    ]
  },
  {
    q: "To be in 1NF, a table must eliminate plural attributes. What does this mean?",
    options: [
      { text: "You must remove all text data.", isCorrect: false, exp: "Text data is perfectly fine as long as it represents a single, atomic concept." },
      { text: "Each cell must contain only one value; no comma-separated lists.", isCorrect: true, exp: "Correct! Every attribute must be atomic." },
      { text: "You must have exactly five columns.", isCorrect: false, exp: "The number of columns does not determine normal forms." },
      { text: "The table must be split into three.", isCorrect: false, exp: "1NF doesn't strictly dictate splitting into three tables; it dictates eliminating repeating groups." }
    ]
  },
  {
    q: "Why is a plural attribute a violation of 1NF?",
    options: [
      { text: "It makes the table too wide.", isCorrect: false, exp: "Table width is a physical storage concern, not a logical normalization rule." },
      { text: "It creates a dependency on the primary key.", isCorrect: false, exp: "Everything should depend on the primary key. That is not a violation." },
      { text: "It makes searching, sorting, and calculating data within that cell impossible.", isCorrect: true, exp: "Correct! The database treats 'Math, Science' as one giant block of text, preventing you from easily querying just 'Science'." },
      { text: "It violates security protocols.", isCorrect: false, exp: "Security is handled via permissions, not normalization forms." }
    ]
  },
  {
    q: "How do you resolve a plural attribute to satisfy 1NF?",
    options: [
      { text: "Convert the list into a single string.", isCorrect: false, exp: "That is exactly what a plural attribute already is: a lumped string of data." },
      { text: "Move the plural attribute to a separate table with a link to the original ID.", isCorrect: true, exp: "Correct! This allows every distinct value to have its own dedicated, atomic row." },
      { text: "Delete all records that have multiple values.", isCorrect: false, exp: "Deleting user data is never the solution to poor database structure!" },
      { text: "Merge two tables into one.", isCorrect: false, exp: "Normalization usually involves splitting tables, not merging them." }
    ]
  },
  {
    q: "True or False: In 1NF, every record must be unique.",
    options: [
      { text: "True.", isCorrect: true, exp: "Correct! Having a defined Primary Key (which enforces uniqueness) is a prerequisite for a relational table to even be in 1NF." },
      { text: "False.", isCorrect: false, exp: "Incorrect. If a table doesn't have unique records, it lacks a primary key and fails the basic definition of a relational table." }
    ]
  },
  {
    q: "What happens to storage space when you have massive data redundancy?",
    options: [
      { text: "It is optimized.", isCorrect: false, exp: "Redundancy is the opposite of optimization." },
      { text: "It is wasted.", isCorrect: true, exp: "Correct! Saving the exact same text ('Sales Training') 5,000 times wastes disk space." },
      { text: "It remains unaffected.", isCorrect: false, exp: "More text characters require more bytes on the hard drive." },
      { text: "It is protected by encryption.", isCorrect: false, exp: "Encryption has nothing to do with redundant data storage." }
    ]
  },
  {
    q: "What is the most dangerous consequence of data redundancy?",
    options: [
      { text: "Files are harder to email.", isCorrect: false, exp: "While technically true of larger files, this is not a database management concern." },
      { text: "Difficulty in maintaining data consistency.", isCorrect: true, exp: "Correct! If you update one duplicate but not the others, the database contradicts itself." },
      { text: "It makes tables visually cluttered.", isCorrect: false, exp: "Visual clutter is a UI problem. Redundancy causes structural data corruption." },
      { text: "It prevents database backups.", isCorrect: false, exp: "You can backup a redundant database, it will just back up the bad data." }
    ]
  },
  {
    q: "Why does redundancy create 'update anomalies'?",
    options: [
      { text: "Because you might update the data in one place but forget the duplicate in another.", isCorrect: true, exp: "Correct! This forces the system to either search every row (slow) or risk contradictory data (fatal)." },
      { text: "Because the computer runs out of memory.", isCorrect: false, exp: "Memory limits trigger crashes, not logical data anomalies." },
      { text: "Because SQL doesn't allow updates to redundant data.", isCorrect: false, exp: "SQL will happily let you update redundant data; the anomaly happens when you miss a row." },
      { text: "Because the server blocks changes to duplicate rows.", isCorrect: false, exp: "Servers do not block updates unless constrained by specific rules." }
    ]
  },
  {
    q: "If a user changes their name and you have to update 50 rows instead of 1, this is a result of:",
    options: [
      { text: "Normalization.", isCorrect: false, exp: "Normalization prevents this exact scenario." },
      { text: "Redundancy.", isCorrect: true, exp: "Correct! The user's name was unnecessarily repeated 50 times in the database." },
      { text: "Atomicity.", isCorrect: false, exp: "Atomicity means single values per cell, which doesn't cause update anomalies." },
      { text: "Candidate Key definition.", isCorrect: false, exp: "Defining keys correctly actually helps fix this issue." }
    ]
  },
  {
    q: "Which of these is a result of effective normalization?",
    options: [
      { text: "Maximum duplication.", isCorrect: false, exp: "Normalization seeks minimum duplication." },
      { text: "Data integrity is maintained because facts are stored in one place.", isCorrect: true, exp: "Correct! If a fact exists only once, it can never contradict itself." },
      { text: "Queries require fewer joins.", isCorrect: false, exp: "Actually, highly normalized databases often require *more* JOINs to reassemble the split data." },
      { text: "The database becomes harder to maintain.", isCorrect: false, exp: "It becomes significantly easier to maintain safely." }
    ]
  },
  {
    q: "Normalization is best described as:",
    options: [
      { text: "A way to make databases smaller.", isCorrect: false, exp: "While it often reduces size by removing duplicates, that is a side-effect, not the primary goal." },
      { text: "A systematic way of ensuring data is organized to reduce duplication.", isCorrect: true, exp: "Correct! It is a set of formal rules to protect data integrity by eliminating redundancy." },
      { text: "A method for increasing user login speed.", isCorrect: false, exp: "Normalization does not directly affect login authentication speed." },
      { text: "A requirement for using Excel.", isCorrect: false, exp: "Excel is a flat spreadsheet, not a relational database system." }
    ]
  },
  {
    q: "Which is a major advantage of a highly normalized database?",
    options: [
      { text: "It is easier to update data because facts exist in a single location.", isCorrect: true, exp: "Correct! By removing redundancy, updates require modifying exactly one row." },
      { text: "It uses only one table for the whole company.", isCorrect: false, exp: "Normalization always results in many separate tables." },
      { text: "It guarantees no one will ever delete data.", isCorrect: false, exp: "It protects against deletion anomalies, but authorized users can still delete data." },
      { text: "It makes the UI faster.", isCorrect: false, exp: "Database structure does not strictly control UI rendering speed." }
    ]
  },
  {
    q: "What does 'Atomic' mean in the context of 1NF?",
    options: [
      { text: "That the data is small enough to fit on a screen.", isCorrect: false, exp: "Screen size has no bearing on database normalization." },
      { text: "That the value cannot be divided into smaller, meaningful parts.", isCorrect: true, exp: "Correct! It holds a single, indivisible concept (like one course name, not a list of three)." },
      { text: "That the data is stored in the cloud.", isCorrect: false, exp: "Cloud storage is a hosting method, not a data structure." },
      { text: "That the data is highly secure.", isCorrect: false, exp: "Atomicity is about structure, not encryption or security." }
    ]
  }
];

const ROOM_5_BANK = [
  {
    q: "A table is in 2NF if it is already in 1NF and:",
    options: [
      { text: "It has no transitive dependencies.", isCorrect: false, exp: "Eliminating transitive dependencies is the rule for 3NF, not 2NF." },
      { text: "Every non-key attribute is fully functionally dependent on the entire Primary Key.", isCorrect: true, exp: "Correct! This means no attribute can depend on just a piece of a composite key." },
      { text: "It has exactly one column.", isCorrect: false, exp: "Tables usually have multiple columns to hold meaningful relationships." },
      { text: "It uses BCNF.", isCorrect: false, exp: "BCNF is a stricter, later form. 2NF must be achieved first." }
    ]
  },
  {
    q: "What is a 'Partial Dependency'?",
    options: [
      { text: "When an attribute depends on only part of a composite primary key.", isCorrect: true, exp: "Correct! If the key is [A+B], but an attribute only needs [A] to be identified, it is partially dependent." },
      { text: "When an attribute is not stored at all.", isCorrect: false, exp: "Not storing an attribute simply means it doesn't exist in the schema." },
      { text: "When an attribute depends on a non-key column.", isCorrect: false, exp: "This describes a Transitive Dependency (a 3NF violation)." },
      { text: "When a table has no primary key.", isCorrect: false, exp: "If a table lacks a primary key, it violates basic 1NF structure." }
    ]
  },
  {
    q: "If a primary key is made of two columns, [OrderID, ProductID], what must be true for the table to be in 2NF?",
    options: [
      { text: "All non-key attributes must depend on OrderID only.", isCorrect: false, exp: "If they depend on OrderID only, they have a partial dependency, violating 2NF." },
      { text: "All non-key attributes must depend on ProductID only.", isCorrect: false, exp: "If they depend on ProductID only, they have a partial dependency, violating 2NF." },
      { text: "All non-key attributes must depend on both OrderID and ProductID.", isCorrect: true, exp: "Correct! They must depend on the whole key, enforcing full functional dependence." },
      { text: "There can be no non-key attributes.", isCorrect: false, exp: "A table can definitely have non-key attributes and still be in 2NF." }
    ]
  },
  {
    q: "True or False: A table with a simple primary key can have a partial dependency.",
    options: [
      { text: "True.", isCorrect: false, exp: "Incorrect. If there is only one column in the key, it's impossible to depend on a 'piece' of it." },
      { text: "False.", isCorrect: true, exp: "Correct! Simple keys have no pieces, so by definition, partial dependencies are impossible." }
    ]
  },
  {
    q: "Which Normal Form is specifically designed to eliminate partial dependencies?",
    options: [
      { text: "1NF", isCorrect: false, exp: "1NF eliminates repeating groups." },
      { text: "2NF", isCorrect: true, exp: "Correct! 2NF focuses entirely on removing partial dependencies." },
      { text: "3NF", isCorrect: false, exp: "3NF focuses on transitive dependencies." },
      { text: "BCNF", isCorrect: false, exp: "BCNF addresses overlapping candidate keys." }
    ]
  },
  {
    q: "In a table ProjectAssignment(EmpID 🔑, ProjectID 🔑, EmpName), why is there a 2NF violation?",
    options: [
      { text: "EmpName depends on EmpID only, which is only part of the composite key.", isCorrect: true, exp: "Correct! EmpName doesn't change based on the Project, so it's partially dependent." },
      { text: "ProjectID is not a key.", isCorrect: false, exp: "ProjectID is clearly marked as part of the primary key." },
      { text: "EmpName is not a string.", isCorrect: false, exp: "Data types do not dictate normal forms." },
      { text: "There is no violation.", isCorrect: false, exp: "There is absolutely a violation here. EmpName causes redundancy." }
    ]
  },
  {
    q: "If a table Sales(StoreID 🔑, Date 🔑, StoreManager), what is the partial dependency?",
    options: [
      { text: "Date depends on StoreID.", isCorrect: false, exp: "Date is part of the primary key, not a dependent attribute." },
      { text: "StoreManager depends on StoreID only, ignoring Date.", isCorrect: true, exp: "Correct! The manager of the store doesn't change every single day, so it relies only on StoreID." },
      { text: "StoreID depends on Date.", isCorrect: false, exp: "StoreID is part of the primary key, not a dependent attribute." },
      { text: "StoreManager depends on Date.", isCorrect: false, exp: "The manager of the store doesn't change just because the date changes." }
    ]
  },
  {
    q: "How do you fix a 2NF violation?",
    options: [
      { text: "Merge the table with another table.", isCorrect: false, exp: "Normalization almost always involves dividing tables, not merging them." },
      { text: "Remove the primary key entirely.", isCorrect: false, exp: "Removing the primary key breaks the database rules completely." },
      { text: "Move the partially dependent attribute and the specific key it relies on into a new table.", isCorrect: true, exp: "Correct! You break it off so it can be stored accurately without duplication." },
      { text: "Change the column name.", isCorrect: false, exp: "Changing a name doesn't change the underlying structural flaw." }
    ]
  },
  {
    q: "Which of these is the main sign of a 2NF violation?",
    options: [
      { text: "A column that is empty.", isCorrect: false, exp: "Empty (null) columns don't violate 2NF." },
      { text: "A table with a composite key where some attributes don't need the whole key.", isCorrect: true, exp: "Correct! Composite keys are exactly where partial dependencies happen." },
      { text: "A table with only one column.", isCorrect: false, exp: "A one-column table is actually perfectly normalized by default." },
      { text: "A table where all attributes are primary keys.", isCorrect: false, exp: "If all attributes are keys, there are no non-key attributes to cause partial dependencies." }
    ]
  },
  {
    q: "If you have CourseCredits in a table StudentGrade(StudentID 🔑, CourseID 🔑, Grade, CourseCredits), which attribute is the partial dependency?",
    options: [
      { text: "StudentID", isCorrect: false, exp: "StudentID is part of the key itself." },
      { text: "Grade", isCorrect: false, exp: "Grade requires BOTH the student and the course, so it is fully dependent." },
      { text: "CourseCredits", isCorrect: true, exp: "Correct! The number of credits a course gives doesn't depend on which student is taking it." },
      { text: "CourseID", isCorrect: false, exp: "CourseID is part of the key itself." }
    ]
  },
  {
    q: "Why does 2NF require 'Full Functional Dependence'?",
    options: [
      { text: "To ensure that data is not accidentally deleted by the user.", isCorrect: false, exp: "Permissions prevent accidental deletion, not normalization." },
      { text: "To ensure that every non-key attribute is determined by the entirety of the composite key, not just a portion.", isCorrect: true, exp: "Correct! This completely blocks partial dependencies." },
      { text: "To improve the sorting speed of the table.", isCorrect: false, exp: "Sorting speed is improved with indexes, not full functional dependence." },
      { text: "To force all data to be stored as integers.", isCorrect: false, exp: "Functional dependence has nothing to do with data types." }
    ]
  },
  {
    q: "If a table has a composite primary key [ClassID, StudentID] and you have an attribute StudentAddress, why does this violate 2NF?",
    options: [
      { text: "StudentAddress relies on StudentID alone, which is only part of the key.", isCorrect: true, exp: "Correct! The student's home address doesn't change based on the class they are sitting in." },
      { text: "StudentAddress is too long.", isCorrect: false, exp: "String length has nothing to do with normalization rules." },
      { text: "StudentAddress relies on ClassID alone.", isCorrect: false, exp: "A student's address belongs to the student, not the classroom." },
      { text: "This does not violate 2NF.", isCorrect: false, exp: "It absolutely violates 2NF because of the partial dependency." }
    ]
  },
  {
    q: "True or False: Every table in 3NF is automatically in 2NF.",
    options: [
      { text: "True.", isCorrect: true, exp: "Correct! Normal forms are cumulative. You must pass 1NF and 2NF to achieve 3NF." },
      { text: "False.", isCorrect: false, exp: "Incorrect. Normalization is a strict ladder; you cannot reach a higher form without satisfying the lower ones." }
    ]
  },
  {
    q: "What is the 'Functional Dependence' rule?",
    options: [
      { text: "A column should be determined by the primary key.", isCorrect: true, exp: "Correct! If I give you the Primary Key, you should be able to pinpoint exactly one value for that column." },
      { text: "A column should be determined by the table name.", isCorrect: false, exp: "Table names categorize data, they don't determine attribute values." },
      { text: "A column should be determined by the user login.", isCorrect: false, exp: "User logins handle access control, not data logic." },
      { text: "A column should be determined by the row count.", isCorrect: false, exp: "Row count is aggregate metadata, not a relational dependency." }
    ]
  },
  {
    q: "Why does 2NF care about 'Full Functional Dependence'?",
    options: [
      { text: "To prevent attributes from being connected to only a piece of the record's identity.", isCorrect: true, exp: "Correct! Connecting an attribute to a piece causes that attribute to duplicate every time the piece repeats." },
      { text: "To make sure the database is readable by humans.", isCorrect: false, exp: "Normalization actually makes databases harder to read for humans (requiring JOINs), but safer for data integrity." },
      { text: "To allow for faster data deletion.", isCorrect: false, exp: "Deletion speed is not the goal of normal forms." },
      { text: "To increase the total storage capacity.", isCorrect: false, exp: "It optimizes storage use, it doesn't increase hardware capacity." }
    ]
  },
  {
    q: "If you see a composite key [UserID, OrderID] and an attribute UserName, what is the flaw?",
    options: [
      { text: "UserName is missing.", isCorrect: false, exp: "UserName is literally listed in the prompt." },
      { text: "UserName is transitively dependent on UserID.", isCorrect: false, exp: "Transitive dependencies occur between two non-key attributes." },
      { text: "UserName is partially dependent on UserID.", isCorrect: true, exp: "Correct! The user's name does not change based on which order they place." },
      { text: "UserName is fully dependent on OrderID.", isCorrect: false, exp: "The UserName belongs to the User, not the Order itself." }
    ]
  },
  {
    q: "What is the ultimate result of achieving 2NF?",
    options: [
      { text: "Each table represents a single, complete business fact about the primary key.", isCorrect: true, exp: "Correct! You successfully broke off the partial facts into their own dedicated tables." },
      { text: "The database is now de-normalized.", isCorrect: false, exp: "This is literally the process of normalization." },
      { text: "All primary keys become simple keys.", isCorrect: false, exp: "You can still have composite keys in 2NF, they just won't have partial dependencies." },
      { text: "Query performance is always improved by 50%.", isCorrect: false, exp: "Performance depends on indexing and the specific RDBMS, not just normal forms." }
    ]
  },
  {
    q: "If you have an attribute that is only dependent on one part of a composite key, what have you failed to achieve?",
    options: [
      { text: "1NF.", isCorrect: false, exp: "1NF is about atomic values, not composite dependencies." },
      { text: "2NF.", isCorrect: true, exp: "Correct! 2NF specifically prohibits this exact scenario (partial dependencies)." },
      { text: "BCNF.", isCorrect: false, exp: "BCNF is a later check. You haven't even passed 2NF yet." },
      { text: "Primary Key Uniqueness.", isCorrect: false, exp: "The primary key can still be totally unique while having partial dependencies." }
    ]
  }
];

const ROOM_6_BANK = [
  {
    q: "To be in 3NF, a table must be in 2NF and:",
    options: [
      { text: "Contain no partial dependencies.", isCorrect: false, exp: "Removing partial dependencies is the rule to reach 2NF, not 3NF." },
      { text: "Have no non-key attribute transitively dependent on the primary key.", isCorrect: true, exp: "Correct! In 3NF, non-key attributes cannot depend on other non-key attributes." },
      { text: "Have at least five tables.", isCorrect: false, exp: "The number of tables does not determine normal form compliance." },
      { text: "Contain only integers.", isCorrect: false, exp: "Data types have nothing to do with normalization forms." }
    ]
  },
  {
    q: "What is a 'Transitive Dependency'?",
    options: [
      { text: "When attribute A determines attribute B, and attribute B determines attribute C.", isCorrect: true, exp: "Correct! This creates a chain where C indirectly (transitively) depends on A." },
      { text: "When attribute A determines attribute B, and attribute A determines attribute C.", isCorrect: false, exp: "This just means A is the primary key determining multiple attributes. This is perfectly normal." },
      { text: "When two tables are joined together.", isCorrect: false, exp: "Joining tables is a query operation, not a structural dependency." },
      { text: "When a key is missing.", isCorrect: false, exp: "A missing key breaks 1NF, not 3NF." }
    ]
  },
  {
    q: "If EmpID determines DeptCode, and DeptCode determines DeptHead, which is the transitive dependency?",
    options: [
      { text: "The relationship between EmpID and DeptCode.", isCorrect: false, exp: "This is a standard, healthy dependency (Key determines Non-Key)." },
      { text: "The relationship where DeptCode determines DeptHead.", isCorrect: true, exp: "Correct! DeptCode is a non-key attribute, but it is acting as a determinant for DeptHead." },
      { text: "The relationship between EmpID and DeptHead.", isCorrect: false, exp: "EmpID indirectly determines DeptHead, but the flaw itself is the DeptCode -> DeptHead link." },
      { text: "None of the above.", isCorrect: false, exp: "There is definitely a transitive dependency here." }
    ]
  },
  {
    q: "True or False: If a table is in 3NF, it is automatically in 2NF.",
    options: [
      { text: "True.", isCorrect: true, exp: "Correct! Normalization is cumulative. You must pass 1NF and 2NF to reach 3NF." },
      { text: "False.", isCorrect: false, exp: "Incorrect. You cannot skip steps in the normalization hierarchy." }
    ]
  },
  {
    q: "A transitive dependency is specifically defined as a dependency between:",
    options: [
      { text: "A primary key and an attribute.", isCorrect: false, exp: "This is a standard functional dependency, which is exactly what we want." },
      { text: "Two non-key attributes.", isCorrect: true, exp: "Correct! When one non-key attribute dictates another, it creates a transitive chain." },
      { text: "Two foreign keys.", isCorrect: false, exp: "Foreign keys link tables; they don't define transitive dependencies." },
      { text: "A table and a database.", isCorrect: false, exp: "This is a structural container relationship, not an attribute dependency." }
    ]
  },
  {
    q: "In the normalization process, which rule do you check first?",
    options: [
      { text: "3NF", isCorrect: false, exp: "3NF is checked after 1NF and 2NF." },
      { text: "2NF", isCorrect: false, exp: "2NF is checked after 1NF." },
      { text: "1NF", isCorrect: true, exp: "Correct! You must ensure data is atomic and uniquely identified before checking advanced dependencies." },
      { text: "BCNF", isCorrect: false, exp: "BCNF is checked after 3NF." }
    ]
  },
  {
    q: "Why must you satisfy 1NF before checking for transitive dependencies?",
    options: [
      { text: "Because 3NF assumes the data is already atomic and uniquely identified.", isCorrect: true, exp: "Correct! You can't map dependencies if the cells contain multiple values or lack a primary key." },
      { text: "Because 1NF is the foundational rule of relational databases.", isCorrect: false, exp: "1NF is the foundational rule of relational databases." },
      { text: "Because the database won't start.", isCorrect: false, exp: "A database system will start regardless of how badly the data is organized." },
      { text: "Because 3NF is easier to check.", isCorrect: false, exp: "They check different things, but 1NF is the mandatory first step." }
    ]
  },
  {
    q: "If a table fails 2NF, what is the most likely cause?",
    options: [
      { text: "A transitive dependency.", isCorrect: false, exp: "Transitive dependencies cause 3NF violations." },
      { text: "A partial dependency.", isCorrect: true, exp: "Correct! 2NF strictly prohibits an attribute depending on only part of a composite key." },
      { text: "An empty table.", isCorrect: false, exp: "An empty table violates no normalization rules." },
      { text: "Too many primary keys.", isCorrect: false, exp: "A table can only have one primary key." }
    ]
  },
  {
    q: "If a table passes 2NF but fails 3NF, what is the cause?",
    options: [
      { text: "A repeating group.", isCorrect: false, exp: "Repeating groups cause 1NF violations." },
      { text: "A partial dependency.", isCorrect: false, exp: "Partial dependencies cause 2NF violations. If it passed 2NF, it doesn't have these." },
      { text: "A transitive dependency.", isCorrect: true, exp: "Correct! Passing 2NF means all non-keys depend on the whole key, but failing 3NF means some non-keys also depend on each other." },
      { text: "No primary key.", isCorrect: false, exp: "Lacking a primary key means it failed 1NF." }
    ]
  },
  {
    q: "Normalization is cumulative. What does this mean?",
    options: [
      { text: "Each step builds on the structural guarantees of the previous ones.", isCorrect: true, exp: "Correct! You cannot reach 3NF without first satisfying all the rules of 1NF and 2NF." },
      { text: "You can choose which rules to follow.", isCorrect: false, exp: "Cumulative means the exact opposite—you must follow all of them in order." },
      { text: "You only need to follow the highest number (3NF).", isCorrect: false, exp: "You can't follow 3NF without following the others by definition." },
      { text: "You must do them in random order.", isCorrect: false, exp: "They must be done in sequential order (1 -> 2 -> 3)." }
    ]
  },
  {
    q: "The rule 'Every non-key attribute must depend on the key, the whole key, and nothing but the key' summarizes which Normal Forms?",
    options: [
      { text: "1NF only.", isCorrect: false, exp: "1NF ensures atomicity, not full or non-transitive dependence." },
      { text: "2NF and 3NF.", isCorrect: true, exp: "Correct! 'Whole key' refers to 2NF (no partials), and 'nothing but the key' refers to 3NF (no transitives)." },
      { text: "1NF and BCNF only.", isCorrect: false, exp: "This phrase famously describes the combination of 2NF and 3NF." },
      { text: "All rules combined.", isCorrect: false, exp: "It doesn't cover 1NF's atomicity rule or BCNF's overlapping key rule." }
    ]
  },
  {
    q: "In Book(ISBN 🔑, Title, AuthorID, AuthorName), why is AuthorName a 3NF violation?",
    options: [
      { text: "AuthorName depends on AuthorID, which is a non-key attribute.", isCorrect: true, exp: "Correct! It creates a transitive dependency: ISBN -> AuthorID -> AuthorName." },
      { text: "AuthorName is too short.", isCorrect: false, exp: "String length does not dictate normalization rules." },
      { text: "AuthorName is not related to ISBN.", isCorrect: false, exp: "It is related (it's the author of the book), but it's indirectly related via the AuthorID." },
      { text: "It's not a violation.", isCorrect: false, exp: "It is a textbook 3NF violation that will cause update anomalies if the author changes their name." }
    ]
  },
  {
    q: "Scenario: A table contains OrderInfo(OrderID 🔑, ProductList). ProductList contains comma-separated values. Which violation is this?",
    options: [
      { text: "1NF Violation.", isCorrect: true, exp: "Correct! Comma-separated lists are repeating groups, violating 1NF." },
      { text: "2NF Violation.", isCorrect: false, exp: "We check 1NF first. Since it fails 1NF, it can't be evaluated for 2NF yet." },
      { text: "3NF Violation.", isCorrect: false, exp: "We check 1NF first. Since it fails 1NF, it can't be evaluated for 3NF yet." }
    ]
  },
  {
    q: "Scenario: A table Registration(StudentID 🔑, CourseID 🔑, CourseCredits). CourseCredits depends only on CourseID. Which violation is this?",
    options: [
      { text: "1NF Violation.", isCorrect: false, exp: "The values are atomic, so it passes 1NF." },
      { text: "2NF Violation.", isCorrect: true, exp: "Correct! CourseCredits only depends on part of the composite key, creating a partial dependency." },
      { text: "3NF Violation.", isCorrect: false, exp: "It fails 2NF first, so we stop there." }
    ]
  },
  {
    q: "Scenario: A table Employee(EmpID 🔑, OfficeLoc, OfficePhone). OfficePhone depends on OfficeLoc. Which violation is this?",
    options: [
      { text: "1NF Violation.", isCorrect: false, exp: "The values are atomic, so it passes 1NF." },
      { text: "2NF Violation.", isCorrect: false, exp: "The primary key is simple, so partial dependencies are impossible. It passes 2NF." },
      { text: "3NF Violation.", isCorrect: true, exp: "Correct! A non-key attribute (OfficePhone) depends on another non-key attribute (OfficeLoc)." }
    ]
  },
  {
    q: "Scenario: A table Sales(StoreID 🔑, SaleDate 🔑, StoreAddress). StoreAddress depends only on StoreID. Which violation is this?",
    options: [
      { text: "1NF Violation.", isCorrect: false, exp: "The values are atomic, so it passes 1NF." },
      { text: "2NF Violation.", isCorrect: true, exp: "Correct! StoreAddress only depends on part of the composite key, creating a partial dependency." },
      { text: "3NF Violation.", isCorrect: false, exp: "It fails 2NF first, so we stop there." }
    ]
  },
  {
    q: "Scenario: A table Library(BookID 🔑, Genre, GenreDescription). GenreDescription depends on Genre. Which violation is this?",
    options: [
      { text: "1NF Violation.", isCorrect: false, exp: "The values are atomic, so it passes 1NF." },
      { text: "2NF Violation.", isCorrect: false, exp: "The primary key is simple, so partial dependencies are impossible. It passes 2NF." },
      { text: "3NF Violation.", isCorrect: true, exp: "Correct! A non-key attribute (GenreDescription) depends on another non-key attribute (Genre)." }
    ]
  },
  {
    q: "Scenario: A table User(UserID 🔑, EmailList). EmailList has multiple emails separated by semicolons. Which violation is this?",
    options: [
      { text: "1NF Violation.", isCorrect: true, exp: "Correct! Semicolon-separated lists are repeating groups, violating 1NF." },
      { text: "2NF Violation.", isCorrect: false, exp: "We check 1NF first. Since it fails 1NF, it can't be evaluated for 2NF yet." },
      { text: "3NF Violation.", isCorrect: false, exp: "We check 1NF first. Since it fails 1NF, it can't be evaluated for 3NF yet." }
    ]
  },
  {
    q: "True or False: A simple primary key table can NEVER have a 2NF violation.",
    options: [
      { text: "True.", isCorrect: true, exp: "Correct! 2NF targets partial dependencies. You can't depend on 'part' of a key if the key only has one piece." },
      { text: "False.", isCorrect: false, exp: "Incorrect. Because a simple key has no parts, a partial dependency is structurally impossible." }
    ]
  },
  {
    q: "Scenario: A table Staff(StaffID 🔑, ProjectID 🔑, HoursWorked, StaffSalary). StaffSalary depends only on StaffID. Which violation is this?",
    options: [
      { text: "1NF Violation.", isCorrect: false, exp: "The values are atomic, so it passes 1NF." },
      { text: "2NF Violation.", isCorrect: true, exp: "Correct! StaffSalary only depends on part of the composite key, creating a partial dependency." },
      { text: "3NF Violation.", isCorrect: false, exp: "It fails 2NF first, so we stop there." }
    ]
  }
];

const ROOM_7_BANK = [
  {
    q: "What is the primary rule for BCNF?",
    options: [
      { text: "All non-key attributes must depend on the primary key only.", isCorrect: false, exp: "This describes 2NF and 3NF. BCNF looks at determinants, including those that make up a candidate key." },
      { text: "Every determinant must be a candidate key.", isCorrect: true, exp: "Correct! If an attribute can determine another attribute, it must be unique enough to serve as a candidate key for the whole table." },
      { text: "The table must contain only two columns.", isCorrect: false, exp: "The number of columns does not dictate normal form." },
      { text: "No foreign keys are allowed.", isCorrect: false, exp: "Foreign keys are perfectly valid and necessary in BCNF schemas." }
    ]
  },
  {
    q: "If a table is in BCNF, is it automatically in 3NF?",
    options: [
      { text: "Yes.", isCorrect: true, exp: "Correct! Normalization is cumulative. BCNF is a stricter form of 3NF, so anything passing BCNF already passes 3NF." },
      { text: "No.", isCorrect: false, exp: "Incorrect. BCNF builds on the rules of 3NF, meaning you cannot pass BCNF without first passing 3NF." }
    ]
  },
  {
    q: "What is the definition of a 'Candidate Key'?",
    options: [
      { text: "A column that is empty.", isCorrect: false, exp: "Keys cannot be empty by definition." },
      { text: "Any column or set of columns that uniquely identifies a row.", isCorrect: true, exp: "Correct! They are all the 'candidates' that could potentially serve as the primary key." },
      { text: "A column that links two tables.", isCorrect: false, exp: "This defines a Foreign Key." },
      { text: "A column that is only used for sorting.", isCorrect: false, exp: "Keys are used for unique identification, not just sorting." }
    ]
  },
  {
    q: "Why is BCNF considered more strict than 3NF?",
    options: [
      { text: "Because it removes all foreign keys.", isCorrect: false, exp: "Foreign keys are required for relational databases; BCNF does not remove them." },
      { text: "Because it requires every determinant to be a candidate key.", isCorrect: true, exp: "Correct! 3NF only looks at non-key attributes. BCNF catches overlapping keys where part of a candidate key is determined by a non-key." },
      { text: "Because it is easier to implement.", isCorrect: false, exp: "It is often harder to implement because the anomalies are subtler." },
      { text: "Because it requires all data to be numeric.", isCorrect: false, exp: "Data types have no impact on normal forms." }
    ]
  },
  {
    q: "A table is in BCNF if for every functional dependency A -> B, A is a:",
    options: [
      { text: "Superkey.", isCorrect: true, exp: "Correct! A must uniquely identify the row (making it a superkey or candidate key)." },
      { text: "Non-key attribute.", isCorrect: false, exp: "If A is a non-key determining B, that violates 3NF!" },
      { text: "Partial attribute.", isCorrect: false, exp: "If A is partial, it would violate 2NF." },
      { text: "Transitive attribute.", isCorrect: false, exp: "This violates 3NF." }
    ]
  },
  {
    q: "If a table has multiple candidate keys, which normal form is most important to check?",
    options: [
      { text: "1NF.", isCorrect: false, exp: "1NF just checks for atomicity, not key overlap." },
      { text: "2NF.", isCorrect: false, exp: "2NF checks partial dependencies, which is standard." },
      { text: "3NF.", isCorrect: false, exp: "3NF checks transitive dependencies, which is standard." },
      { text: "BCNF.", isCorrect: true, exp: "Correct! BCNF was specifically designed to handle anomalies that occur when tables have multiple, overlapping candidate keys." }
    ]
  },
  {
    q: "What is a 'Superkey'?",
    options: [
      { text: "A key that spans across multiple databases.", isCorrect: false, exp: "Keys exist within a specific table." },
      { text: "Any combination of columns that uniquely identifies a row.", isCorrect: true, exp: "Correct! A candidate key is just a superkey with no unnecessary columns." },
      { text: "A key that is manually created by a user.", isCorrect: false, exp: "Keys define structure, not user creation methods." },
      { text: "A key that does not allow null values.", isCorrect: false, exp: "While true, this alone does not define a superkey's unique identification property." }
    ]
  },
  {
    q: "If you find a dependency A -> B where A is not a candidate key, which normal form have you likely violated?",
    options: [
      { text: "1NF.", isCorrect: false, exp: "1NF deals with repeating groups." },
      { text: "2NF.", isCorrect: false, exp: "2NF deals with partial dependencies on the primary key." },
      { text: "3NF.", isCorrect: false, exp: "While it could be 3NF, BCNF is the specific rule stating EVERY determinant must be a candidate key." },
      { text: "BCNF.", isCorrect: true, exp: "Correct! BCNF specifically states that if A determines B, A MUST be a candidate key." }
    ]
  },
  {
    q: "True or False: A table can be in 3NF but fail BCNF.",
    options: [
      { text: "True.", isCorrect: true, exp: "Correct! If a table has overlapping composite keys, it can pass 3NF but still hide a determinant anomaly caught by BCNF." },
      { text: "False.", isCorrect: false, exp: "Incorrect. 3NF only restricts non-key attributes, leaving a loophole that BCNF closes." }
    ]
  },
  {
    q: "What is a 'Determinant'?",
    options: [
      { text: "Any attribute that determines the value of another attribute.", isCorrect: true, exp: "Correct! If knowing A guarantees you know B, then A is the determinant." },
      { text: "The first column in a table.", isCorrect: false, exp: "Column order does not define relationships." },
      { text: "An attribute that cannot be updated.", isCorrect: false, exp: "Update rules are business logic, not dependency definitions." },
      { text: "A table that has no rows.", isCorrect: false, exp: "An empty table has no impact on determinant logic." }
    ]
  },
  {
    q: "Scenario: [EmpID, SkillID] determines SkillLevel. SkillID determines SkillCategory. Which violation is this?",
    options: [
      { text: "1NF Violation.", isCorrect: false, exp: "The values are atomic, so it passes 1NF." },
      { text: "2NF Violation.", isCorrect: true, exp: "Correct! SkillCategory only depends on SkillID, making it a partial dependency." },
      { text: "3NF Violation.", isCorrect: false, exp: "It fails 2NF first, so we classify it as a 2NF violation." }
    ]
  },
  {
    q: "Scenario: [StudentID, Subject] determines Teacher. Teacher determines Subject. Which violation is this?",
    options: [
      { text: "3NF Violation.", isCorrect: false, exp: "Teacher and Subject are both parts of candidate keys. 3NF only looks at non-key attributes!" },
      { text: "BCNF Violation.", isCorrect: true, exp: "Correct! Teacher determines Subject, but Teacher is NOT a candidate key on its own. This is the classic BCNF overlap." },
      { text: "1NF Violation.", isCorrect: false, exp: "The values are atomic, so it passes 1NF." }
    ]
  },
  {
    q: "Scenario: A table contains [OrderDate, CustomerID, ProductID]. The primary key is [OrderDate, CustomerID]. ProductID depends on OrderDate. Which violation is this?",
    options: [
      { text: "2NF Violation.", isCorrect: true, exp: "Correct! ProductID only depends on OrderDate, which is only part of the composite primary key." },
      { text: "3NF Violation.", isCorrect: false, exp: "It fails 2NF first, so we stop there." },
      { text: "1NF Violation.", isCorrect: false, exp: "The values are atomic, so it passes 1NF." }
    ]
  },
  {
    q: "If a table contains a list of comma-separated values in one cell, which violation is this?",
    options: [
      { text: "1NF Violation.", isCorrect: true, exp: "Correct! Comma-separated lists are repeating groups, violating the atomicity rule of 1NF." },
      { text: "2NF Violation.", isCorrect: false, exp: "We check 1NF first. Since it fails 1NF, it can't be evaluated for 2NF yet." },
      { text: "3NF Violation.", isCorrect: false, exp: "We check 1NF first. Since it fails 1NF, it can't be evaluated for 3NF yet." }
    ]
  },
  {
    q: "If a table [StudentID, CourseID, Grade] has CourseCredits included, and CourseCredits depends only on CourseID, which violation is this?",
    options: [
      { text: "1NF Violation.", isCorrect: false, exp: "The values are atomic, so it passes 1NF." },
      { text: "2NF Violation.", isCorrect: true, exp: "Correct! CourseCredits only depends on CourseID, creating a partial dependency." },
      { text: "3NF Violation.", isCorrect: false, exp: "It fails 2NF first, so we stop there." }
    ]
  },
  {
    q: "To achieve 1NF, you must ensure:",
    options: [
      { text: "No transitive dependencies exist.", isCorrect: false, exp: "This is the rule for 3NF." },
      { text: "No partial dependencies exist.", isCorrect: false, exp: "This is the rule for 2NF." },
      { text: "All attributes are atomic.", isCorrect: true, exp: "Correct! 1NF demands that every cell holds exactly one value." },
      { text: "All determinants are candidate keys.", isCorrect: false, exp: "This is the rule for BCNF." }
    ]
  },
  {
    q: "To achieve 2NF, you must ensure:",
    options: [
      { text: "All non-key attributes are fully dependent on the primary key.", isCorrect: true, exp: "Correct! This explicitly eliminates partial dependencies." },
      { text: "No transitive dependencies exist.", isCorrect: false, exp: "This is the rule for 3NF." },
      { text: "All determinants are candidate keys.", isCorrect: false, exp: "This is the rule for BCNF." },
      { text: "All attributes are atomic.", isCorrect: false, exp: "This is the rule for 1NF. 2NF assumes 1NF is already met." }
    ]
  },
  {
    q: "To achieve 3NF, you must ensure:",
    options: [
      { text: "No transitive dependencies exist.", isCorrect: true, exp: "Correct! No non-key attribute can determine another non-key attribute." },
      { text: "No partial dependencies exist.", isCorrect: false, exp: "This is the rule for 2NF. 3NF assumes 2NF is already met." },
      { text: "All determinants are candidate keys.", isCorrect: false, exp: "This is the rule for BCNF." },
      { text: "All attributes are atomic.", isCorrect: false, exp: "This is the rule for 1NF." }
    ]
  },
  {
    q: "What is the goal of these normalization standards?",
    options: [
      { text: "To standardize data storage and reduce redundant data.", isCorrect: true, exp: "Correct! By removing redundancy, we protect the database from update, insertion, and deletion anomalies." },
      { text: "To make the database incompatible with other systems.", isCorrect: false, exp: "Normalization actually makes systems more standard and reliable." },
      { text: "To increase the amount of storage space used.", isCorrect: false, exp: "Normalization typically decreases storage space by removing duplicate facts." },
      { text: "To simplify SQL queries by making them longer.", isCorrect: false, exp: "While queries may require more JOINs, the primary goal is data integrity, not query length." }
    ]
  }
];

const getSideQuestBank = (bankArray) => {
  const shuffled = [...bankArray].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, 5).map(q => ({
    ...q,
    options: [...q.options].sort(() => 0.5 - Math.random()) 
  }));
};

// ==========================================
// ROOM 1: THE FRICTION LAB
// ==========================================
const Room1FrictionLab = ({ completeRoom }) => {
  const [phase, setPhase] = useState(1);
  const [row1Updated, setRow1Updated] = useState(false);
  const [row3Updated, setRow3Updated] = useState(false);
  const [row4Updated, setRow4Updated] = useState(false);
  const [normUpdated, setNormUpdated] = useState(false);

  const allUnnormalizedUpdated = row1Updated && row3Updated && row4Updated;

  return (
    <RoomContainer title="Room 1: Baseline Diagnostics" subtitle="Observe what happens when databases aren't normalized." maxWidth="max-w-4xl">
      {phase === 1 && (
        <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 shadow-xl text-center mt-4 animate-fade-in">
          <Database className="w-16 h-16 text-blue-400 mx-auto mb-4" />
          <p className="text-lg text-slate-300 leading-relaxed mb-6">
            Welcome to the Agency, Auditor. Before you diagnose client databases, you need to understand the enemy: <strong>Redundancy</strong>.
          </p>
          <p className="text-lg text-slate-300 leading-relaxed mb-8">
            Normalization is the process of organizing databases to remove redundant data. Why? Because redundancy causes anomalies (errors) when inserting, deleting, or updating records. Let's look at a live example.
          </p>
          <button 
            onClick={() => setPhase(2)}
            className="px-8 py-4 bg-blue-500 hover:bg-blue-400 text-slate-900 font-bold rounded-lg transition-colors text-lg flex items-center justify-center gap-2 mx-auto"
          >
            Start Simulation <PlayCircle size={24} />
          </button>
        </div>
      )}

      {phase === 2 && (
        <div className="animate-fade-in flex flex-col items-center w-full">
          <h2 className="text-2xl font-bold text-blue-400 mb-6 w-full text-left">The Unnormalized Nightmare</h2>
          
          <TaskBanner>
            {!row1Updated ? (
              <span><strong>Task:</strong> Instructor John Doe just changed his last name to Brown. <strong>Click on his name in Row 1</strong> to update the database.</span>
            ) : !allUnnormalizedUpdated ? (
              <span className="flex items-start gap-3 text-red-200">
                <AlertTriangle className="text-red-400 shrink-0 mt-1" />
                <span><strong>🚨 UPDATE ANOMALY DETECTED!</strong> You updated Row 1, but Rows 3 and 4 still say 'John Doe'. The data is now inconsistent. <strong>Click on row 3 and 4 to update them.</strong></span>
              </span>
            ) : (
              <span className="flex items-start gap-3 text-amber-200">
                <CheckCircle className="text-amber-400 shrink-0 mt-1" />
                <span>It took 3 clicks to do it manually. In real life, doing this manually or writing code to search every row wastes time and processing power. Also, the table takes more storage because every time 'Sales Training' is repeated, 'John Doe' is also repeated. That is <strong>redundancy</strong>.</span>
              </span>
            )}
          </TaskBanner>

          <div className="w-full bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-2xl mb-8">
            <div className="bg-slate-700 px-4 py-2 font-bold text-slate-300 text-sm tracking-widest uppercase border-b border-slate-600">
              Employee_Training_Log
            </div>
            <table className="w-full text-left">
              <thead className="bg-slate-800/50">
                <tr>
                  <th className="p-4 border-b border-slate-700">EmpID</th>
                  <th className="p-4 border-b border-slate-700">Name</th>
                  <th className="p-4 border-b border-slate-700">Program</th>
                  <th className="p-4 border-b border-slate-700">Instructor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                <tr className="hover:bg-slate-700/50 transition-colors">
                  <td className="p-4 text-slate-400">201</td>
                  <td className="p-4">Alice Smith</td>
                  <td className="p-4">Sales Training</td>
                  <td className="p-4">
                    <button 
                      onClick={() => setRow1Updated(true)}
                      disabled={row1Updated}
                      className={`px-3 py-1 rounded-md font-bold transition-all ${
                        row1Updated ? 'bg-green-900/50 text-green-400' : 'bg-blue-600 hover:bg-blue-500 text-white cursor-pointer shadow-[0_0_10px_rgba(37,99,235,0.5)]'
                      }`}
                    >
                      {row1Updated ? 'John Brown' : 'John Doe'}
                    </button>
                  </td>
                </tr>
                <tr className="hover:bg-slate-700/50 transition-colors">
                  <td className="p-4 text-slate-400">202</td>
                  <td className="p-4">Bob Johnson</td>
                  <td className="p-4">Digital Mktg</td>
                  <td className="p-4 text-slate-300">Jane Smith</td>
                </tr>
                <tr className="hover:bg-slate-700/50 transition-colors">
                  <td className="p-4 text-slate-400">203</td>
                  <td className="p-4">Carol Williams</td>
                  <td className="p-4">Sales Training</td>
                  <td className="p-4">
                    <button 
                      onClick={() => setRow3Updated(true)}
                      disabled={!row1Updated || row3Updated}
                      className={`px-3 py-1 rounded-md font-bold transition-all ${
                        row3Updated ? 'bg-green-900/50 text-green-400' : 
                        row1Updated ? 'bg-red-600 hover:bg-red-500 text-white cursor-pointer shadow-[0_0_15px_rgba(220,38,38,0.5)] animate-pulse' : 
                        'text-slate-300 cursor-not-allowed'
                      }`}
                    >
                      {row3Updated ? 'John Brown' : 'John Doe'}
                    </button>
                  </td>
                </tr>
                <tr className="hover:bg-slate-700/50 transition-colors">
                  <td className="p-4 text-slate-400">204</td>
                  <td className="p-4">David Brown</td>
                  <td className="p-4">Sales Training</td>
                  <td className="p-4">
                    <button 
                      onClick={() => setRow4Updated(true)}
                      disabled={!row1Updated || row4Updated}
                      className={`px-3 py-1 rounded-md font-bold transition-all ${
                        row4Updated ? 'bg-green-900/50 text-green-400' : 
                        row1Updated ? 'bg-red-600 hover:bg-red-500 text-white cursor-pointer shadow-[0_0_15px_rgba(220,38,38,0.5)] animate-pulse' : 
                        'text-slate-300 cursor-not-allowed'
                      }`}
                    >
                      {row4Updated ? 'John Brown' : 'John Doe'}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {allUnnormalizedUpdated && (
            <ActionButton variant="success" icon={Wrench} onClick={() => setPhase(3)}>
              Apply Normalization
            </ActionButton>
          )}
        </div>
      )}

      {phase === 3 && (
        <div className="animate-fade-in flex flex-col items-center w-full">
          <h2 className="text-2xl font-bold text-green-400 mb-6 w-full text-left flex items-center gap-2">
            <CheckCircle /> The Optimized Solution
          </h2>

          <TaskBanner>
            {!normUpdated ? (
              <span><strong>Task:</strong> Now the data is normalized. The Enrollment table only uses IDs. <strong>Try updating John's name in the Training_Program table.</strong></span>
            ) : (
              <span className="flex items-start gap-3 text-green-200">
                <CheckCircle className="text-green-400 shrink-0 mt-1" />
                <span><strong>✅ Success!</strong> Because the instructor's name is only stored in ONE place, you only have to update it ONCE. The Enrollment table automatically points to the updated data via the ProgramID. Zero redundancy, zero anomalies.</span>
              </span>
            )}
          </TaskBanner>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-8">
            <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-xl opacity-80">
              <div className="bg-slate-700 px-4 py-2 font-bold text-slate-300 text-sm tracking-widest uppercase border-b border-slate-600 flex justify-between">
                <span>Enrollment</span> <span className="text-xs text-slate-400 font-normal">(Linking Table)</span>
              </div>
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-800/50">
                  <tr>
                    <th className="p-3 border-b border-slate-700 text-slate-400">EmpID</th>
                    <th className="p-3 border-b border-slate-700 text-blue-300">ProgramID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  <tr><td className="p-3 text-slate-500">201</td><td className="p-3 text-blue-400">301</td></tr>
                  <tr><td className="p-3 text-slate-500">202</td><td className="p-3 text-blue-400">302</td></tr>
                  <tr><td className="p-3 text-slate-500">203</td><td className="p-3 text-blue-400">301</td></tr>
                  <tr><td className="p-3 text-slate-500">204</td><td className="p-3 text-blue-400">301</td></tr>
                </tbody>
              </table>
            </div>

            <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-xl">
              <div className="bg-slate-700 px-4 py-2 font-bold text-slate-300 text-sm tracking-widest uppercase border-b border-slate-600 flex justify-between">
                <span>Training_Program</span> <span className="text-xs text-slate-400 font-normal">(Entity Table)</span>
              </div>
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-800/50">
                  <tr>
                    <th className="p-3 border-b border-slate-700 text-blue-300">ProgramID</th>
                    <th className="p-3 border-b border-slate-700">Program</th>
                    <th className="p-3 border-b border-slate-700">Instructor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  <tr className="hover:bg-slate-700/50">
                    <td className="p-3 text-blue-400">301</td>
                    <td className="p-3">Sales Training</td>
                    <td className="p-3">
                      <button 
                        onClick={() => setNormUpdated(true)}
                        disabled={normUpdated}
                        className={`px-3 py-1 rounded-md font-bold transition-all ${
                          normUpdated ? 'bg-green-900/50 text-green-400' : 'bg-blue-600 hover:bg-blue-500 text-white cursor-pointer shadow-[0_0_15px_rgba(37,99,235,0.5)] animate-pulse'
                        }`}
                      >
                        {normUpdated ? 'John Brown' : 'John Doe'}
                      </button>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-700/50">
                    <td className="p-3 text-blue-400">302</td>
                    <td className="p-3">Digital Mktg</td>
                    <td className="p-3 text-slate-300">Jane Smith</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {normUpdated && (
            <div className="flex flex-col items-center animate-fade-in mt-4 w-full">
              <div className="text-center mb-6">
                <span className="inline-block bg-blue-900/50 text-blue-300 px-4 py-2 rounded-full font-bold uppercase tracking-widest border border-blue-500/50">
                  +1 Patch Token Earned
                </span>
              </div>
              <ActionButton variant="success" icon={ArrowRight} onClick={() => completeRoom(1)}>
                Complete Mission & Return to Hub
              </ActionButton>
            </div>
          )}
        </div>
      )}
    </RoomContainer>
  );
};

// ==========================================
// ROOM 2: VOCABULARY VAULT
// ==========================================
const Room2VocabularyVault = ({ completeRoom, dropEfficiency, addEfficiency }) => {
  const [step, setStep] = useState(1);
  const [aiMessage, setAiMessage] = useState("");
  const [selectedCols, setSelectedCols] = useState([]);
  const [foundNonKeys, setFoundNonKeys] = useState([]);
  const [showStep1Hint, setShowStep1Hint] = useState(false);
  const [showStep4Hint, setShowStep4Hint] = useState(false);
  
  const [selectedTerm, setSelectedTerm] = useState(null);
  const [matchedPairs, setMatchedPairs] = useState([]);

  const recapTerms = ["Functional Dependency", "Partial Dependency", "Transitive Dependency"];
  const recapDefs = [
    { id: 'part', text: "A non-key attribute depends on only part of a composite primary key.", match: "Partial Dependency" },
    { id: 'trans', text: "A non-key attribute depends on another non-key attribute.", match: "Transitive Dependency" },
    { id: 'func', text: "An attribute (or set) completely determines another attribute.", match: "Functional Dependency" }
  ];

  const handleTermClick = (term) => {
      if (!matchedPairs.includes(term)) setSelectedTerm(term);
  };

  const handleDefClick = (def) => {
      if (selectedTerm) {
          if (def.match === selectedTerm) {
              const newMatched = [...matchedPairs, selectedTerm];
              setMatchedPairs(newMatched);
              setSelectedTerm(null);
              if (newMatched.length === 3) {
                  setTimeout(() => setStep(10), 1000);
              }
          } else {
              dropEfficiency(5);
              alert("❌ Incorrect match. Think about how the attributes relate to the keys. Try again!");
              setSelectedTerm(null);
          }
      }
  };

  const handleVocabClick = (colName) => {
    if (step === 1) {
       if (colName === 'EmpID') {
           dropEfficiency(5);
           alert("❌ Incorrect. EmpID uniquely identifies the row, so it is a Key attribute. Try again.");
       } else {
           if (!foundNonKeys.includes(colName)) {
               const newFound = [...foundNonKeys, colName];
               setFoundNonKeys(newFound);
               if (newFound.length === 3) {
                   setTimeout(() => setStep(2), 500); 
               }
           }
       }
    } else if (step === 2) {
       if (colName === 'EmpID') {
           setStep(3);
       } else {
           dropEfficiency(5);
           alert("❌ Incorrect. The Primary Key uniquely identifies the row. Try again.");
       }
    }
  };

  const handleDeptMcq = (answer) => {
     if (answer === 'FK') {
        addEfficiency(2); 
        setStep(4);
        setAiMessage(<span>Welcome to the Dependency Decoder. Let's analyze how data connects.</span>);
     } else {
        dropEfficiency(5);
        alert("❌ Incorrect. It refers to a primary key in another table.");
     }
  };

  const toggleCol = (col) => {
      setSelectedCols(prev => prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]);
  };

  const handleFuncDepSubmit = () => {
      if (selectedCols.includes('EmpID') && selectedCols.includes('ProgramID') && selectedCols.length === 2) {
          setAiMessage(<span>✅ Spot on! You need both the Employee and the Program to find a specific Grade. Because Grade relies on this specific combination, we say Grade is <strong>Functionally Dependent</strong> on the primary key.</span>);
          setTimeout(() => { setStep(5); setSelectedCols([]); }, 5000);
      } else if (selectedCols.length === 1 && selectedCols.includes('EmpID')) {
          dropEfficiency(5);
          setAiMessage(<span>🤖 AI Auditor: Not quite. If you only know it's Alice (EmpID 201), do you know her exact grade? What if she is taking 3 different programs?</span>);
      } else if (selectedCols.length === 1 && selectedCols.includes('ProgramID')) {
          dropEfficiency(5);
          setAiMessage(<span>🤖 AI Auditor: Close, but think about this: Many employees take the same Program. If you only have the ProgramID, how do you know WHO got the grade?</span>);
      } else {
          dropEfficiency(5);
          setAiMessage(<span>🤖 AI Auditor: Let's rethink. What is the absolute MINIMUM combination of identifiers needed to pinpoint exactly one person's grade in a specific class?</span>);
      }
  };

  const handlePartialDep = (col) => {
      if (col === 'ProgramName') {
          setAiMessage(<span>✅ Correct! <strong>ProgramName</strong> only depends on <strong>ProgramID</strong>, not the employee taking it. Because it only relies on <em>part</em> of our composite key, this is a <strong>Partial Dependency</strong>. This causes massive redundancy!</span>);
      } else {
          dropEfficiency(5);
          setAiMessage(<span>Look closer at <strong>ProgramName</strong>. ProgramName only depends on ProgramID, not the employee taking it. Because it only relies on <em>part</em> of our composite key, this is a <strong>Partial Dependency</strong>. This causes massive redundancy!</span>);
      }
      setStep(6);
  };

  const handleBonusSimplePk = (answer) => {
      if (answer === 'No') {
          addEfficiency(2);
          setStep(7);
          setAiMessage(<span>Brilliant logic! Since a simple key has no 'parts', a partial dependency is impossible. But are simple keys completely immune to redundancy? Let's find out.</span>);
      } else {
          dropEfficiency(5);
          setStep(7);
          setAiMessage(<span>Actually, the answer is No. If a key is just one column, there are no 'parts' for an attribute to depend on! But they aren't completely safe from redundancy...</span>);
      }
  };

  const handleTransitivePK = (col) => {
      if (col === 'EmpID') {
          setStep(8);
      } else {
          dropEfficiency(5);
          alert("❌ Incorrect. The Primary Key uniquely identifies each row (EmpID). Try again.");
      }
  };

  const handleTransitiveChain = (col) => {
      if (col === 'DeptID') {
          setAiMessage(<span>✅ Perfect! <strong>DeptLocation</strong> depends on <strong>DeptID</strong>, which depends on the <strong>EmpID</strong>. This chain is a <strong>Transitive Dependency</strong>. You've fully calibrated your scanner!</span>);
      } else {
          dropEfficiency(5);
          setAiMessage(<span>You can find the <strong>DeptLocation</strong> if you know the <strong>DeptID</strong>! DeptLocation depends on DeptID, which depends on the EmpID. This chain is a <strong>Transitive Dependency</strong>. You've fully calibrated your scanner!</span>);
      }
      setTimeout(() => setStep(9), 6000); 
  };

  return (
    <RoomContainer title="Room 2: Definitions & Terminology" subtitle="Calibrate your diagnostic scanner before proceeding.">
      {step <= 3 && (
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl animate-fade-in">
          {step === 1 && (
            <TaskBanner>
              <div>
                <span><strong>Step 1:</strong> Click on the headers for any non-key attributes.</span>
                {!showStep1Hint ? (
                  <button onClick={() => { setShowStep1Hint(true); dropEfficiency(2); alert("💡 Hint purchased for -2% Efficiency."); }} className="ml-4 text-xs bg-slate-700 hover:bg-slate-600 text-amber-300 px-3 py-1 rounded transition-colors">
                    Need a hint? (-2%)
                  </button>
                ) : (
                  <span className="ml-4 text-sm text-amber-300 animate-fade-in"><em>Hint: A Non-Key Attribute is any attribute that is NOT part of a Candidate or Primary Key.</em></span>
                )}
              </div>
            </TaskBanner>
          )}
          {step === 2 && <TaskBanner><strong>Step 2:</strong> Excellent. Now, click the column header that represents the <strong>Primary Key</strong>.</TaskBanner>}
          {step === 3 && <TaskBanner><strong>Step 3: Bonus Question (+2% Eff):</strong> What role does <code>DepartmentID</code> play in this table?</TaskBanner>}

          <div className="w-full bg-slate-900 rounded-lg overflow-hidden border border-slate-600 mb-6">
            <table className="w-full text-center">
              <thead className="bg-slate-700">
                <tr>
                  {['EmpID', 'FirstName', 'LastName', 'DepartmentID'].map(col => (
                    <th key={col} className="p-0 border-r border-slate-600 last:border-0">
                      <button 
                        onClick={() => handleVocabClick(col)}
                        disabled={step === 3 || (step === 1 && foundNonKeys.includes(col))}
                        className={`w-full p-4 font-bold transition-colors ${
                          step === 1 ? (
                            foundNonKeys.includes(col) ? 'text-amber-500 cursor-default' : 'hover:bg-slate-600 cursor-pointer text-slate-300'
                          ) : step === 2 ? (
                            'hover:bg-slate-600 cursor-pointer text-slate-300'
                          ) : 'text-slate-400 cursor-default'
                        }`}
                      >
                        {col}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-slate-400">
                <tr><td className="p-3 border-r border-slate-700">201</td><td className="p-3 border-r border-slate-700">Alice</td><td className="p-3 border-r border-slate-700">Smith</td><td className="p-3">101</td></tr>
              </tbody>
            </table>
          </div>

          {step === 3 && (
            <div className="flex gap-4 justify-center animate-fade-in">
              <button onClick={() => handleDeptMcq('PK')} className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors">Primary Key</button>
              <button onClick={() => handleDeptMcq('FK')} className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors">Foreign Key</button>
              <button onClick={() => handleDeptMcq('CK')} className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors">Composite Key</button>
            </div>
          )}
        </div>
      )}

      {step >= 4 && step <= 8 && (
        <div className="space-y-6 animate-fade-in w-full">
          <AIAuditor message={aiMessage} />

          {step <= 6 && (
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl w-full">
              {step === 4 && (
                <TaskBanner>
                  <div>
                    <span><strong>Dependency decoder: Task 1:</strong> If we want to identify a specific piece of information, like an employee's exact Grade, how can we ensure we pinpoint exactly ONE row? Find the primary key and submit.</span>
                    {!showStep4Hint ? (
                      <button onClick={() => { setShowStep4Hint(true); dropEfficiency(2); alert("💡 Hint purchased for -2% Efficiency."); }} className="ml-4 text-xs bg-slate-700 hover:bg-slate-600 text-amber-300 px-3 py-1 rounded transition-colors">
                        Need a hint? (-2%)
                      </button>
                    ) : (
                      <span className="ml-4 text-sm text-amber-300 animate-fade-in"><em>Hint: The primary key is composite.</em></span>
                    )}
                  </div>
                </TaskBanner>
              )}
              {step === 5 && <TaskBanner><strong>Task 2:</strong> The end goal of normalization is that every column is FULLY functionally dependent on the Primary Key only. Is that true here? Do all non-key attributes fully depend on our primary key (EmpID, ProgramID)? <strong>Select any non-key attribute that does NOT, or click 'Fully Dependent' below.</strong></TaskBanner>}
              {step === 6 && <TaskBanner><strong>Bonus Question (+2% Eff):</strong> If a table only has a Simple Primary Key (just one column), can it have a Partial Dependency?</TaskBanner>}

              <div className="w-full bg-slate-900 rounded-lg overflow-hidden border border-slate-600 mb-6">
                <table className="w-full text-center">
                  <thead className="bg-slate-700">
                    <tr>
                      {['EmpID', 'ProgramID', 'ProgramName', 'Grade'].map(col => (
                        <th key={col} className="p-0 border-r border-slate-600 last:border-0">
                          <button 
                            onClick={() => {
                                if (step === 4) toggleCol(col);
                                if (step === 5 && (col === 'ProgramName' || col === 'Grade')) handlePartialDep(col);
                            }}
                            disabled={step > 5 || (step === 5 && (col === 'EmpID' || col === 'ProgramID'))}
                            className={`w-full p-3 font-bold transition-colors ${
                              selectedCols.includes(col) ? 'text-amber-500' : 
                              step === 4 ? 'hover:bg-slate-600 text-slate-300 cursor-pointer' : 
                              step === 5 && (col === 'ProgramName' || col === 'Grade') ? 'hover:bg-slate-600 text-slate-300 cursor-pointer' :
                              'text-slate-400 cursor-default'
                            }`}
                          >
                            {col}
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="text-slate-400">
                    <tr><td className="p-2 border-r border-slate-700">201</td><td className="p-2 border-r border-slate-700">301</td><td className="p-2 border-r border-slate-700">Sales Training</td><td className="p-2">A</td></tr>
                    <tr><td className="p-2 border-r border-slate-700">201</td><td className="p-2 border-r border-slate-700">302</td><td className="p-2 border-r border-slate-700">Digital Mktg</td><td className="p-2">B</td></tr>
                    <tr><td className="p-2 border-r border-slate-700">202</td><td className="p-2 border-r border-slate-700">301</td><td className="p-2 border-r border-slate-700">Sales Training</td><td className="p-2">A</td></tr>
                  </tbody>
                </table>
              </div>

              {step === 4 && <ActionButton onClick={handleFuncDepSubmit}>Submit Selection</ActionButton>}
              {step === 5 && <ActionButton onClick={() => handlePartialDep('Fully dependent')}>Fully Dependent</ActionButton>}
              {step === 6 && (
                <div className="flex gap-4">
                  <button onClick={() => handleBonusSimplePk('Yes')} className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors">Yes</button>
                  <button onClick={() => handleBonusSimplePk('No')} className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 font-bold rounded-lg transition-colors">No</button>
                </div>
              )}
            </div>
          )}

          {step >= 7 && (
             <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl animate-fade-in w-full">
               {step === 7 && <TaskBanner><strong>Task 3:</strong> First, what is the primary key of this table? <strong>Click on the header for the Primary Key.</strong></TaskBanner>}
               {step === 8 && <TaskBanner><strong>Task 4:</strong> Is there a way to find the DeptLocation without using EmpID? <strong>Click on the column that can do that, or click "No other way" below.</strong></TaskBanner>}
               
               <div className="w-full bg-slate-900 rounded-lg overflow-hidden border border-slate-600 mb-6">
                <table className="w-full text-center">
                  <thead className="bg-slate-700">
                    <tr>
                      {['EmpID', 'Name', 'DeptID', 'DeptLocation'].map(col => (
                        <th key={col} className="p-0 border-r border-slate-600 last:border-0">
                          <button 
                            onClick={() => {
                                if (step === 7) handleTransitivePK(col);
                                if (step === 8 && col !== 'EmpID' && col !== 'Name') handleTransitiveChain(col);
                            }}
                            disabled={step > 8 || (step === 8 && (col === 'EmpID' || col === 'Name'))}
                            className={`w-full p-3 font-bold transition-colors ${
                              step === 7 ? 'hover:bg-slate-600 text-slate-300 cursor-pointer' : 
                              step === 8 && col !== 'EmpID' && col !== 'Name' ? 'hover:bg-slate-600 text-slate-300 cursor-pointer' :
                              'text-slate-400 cursor-default'
                            }`}
                          >
                            {col}
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="text-slate-400">
                    <tr><td className="p-2 border-r border-slate-700">201</td><td className="p-2 border-r border-slate-700">Alice</td><td className="p-2 border-r border-slate-700">101</td><td className="p-2">New York</td></tr>
                    <tr><td className="p-2 border-r border-slate-700">202</td><td className="p-2 border-r border-slate-700">Bob</td><td className="p-2 border-r border-slate-700">102</td><td className="p-2">LA</td></tr>
                  </tbody>
                </table>
              </div>

              {step === 8 && (
                  <button onClick={() => { dropEfficiency(5); setAiMessage(<span>🤖 <strong>Are you sure?</strong> If we have the Department ID (DeptID), we can find the location! DeptLocation depends directly on DeptID, which is what creates the transitive dependency.</span>); }} className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg w-full transition-colors">No other way</button>
              )}
             </div>
          )}
        </div>
      )}

      {step >= 9 && (
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl animate-fade-in w-full mt-6">
            <TaskBanner><strong>Final Calibration:</strong> Match the dependency type to its exact definition. Click a term, then click its definition.</TaskBanner>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex flex-col gap-4">
                    {recapTerms.map(term => {
                        const isMatched = matchedPairs.includes(term);
                        const isSelected = selectedTerm === term;
                        return (
                            <button 
                                key={term}
                                onClick={() => handleTermClick(term)}
                                disabled={isMatched}
                                className={`p-4 rounded-lg font-bold transition-all text-left border-2 ${
                                    isMatched ? 'bg-green-900/30 border-green-500/50 text-green-500 cursor-default' : 
                                    isSelected ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]' : 
                                    'bg-slate-700 border-slate-600 hover:bg-slate-600 text-slate-200'
                                }`}
                            >
                                {isMatched ? `✅ ${term}` : term}
                            </button>
                        )
                    })}
                </div>

                <div className="flex flex-col gap-4">
                    {recapDefs.map(def => {
                        const isMatched = matchedPairs.includes(def.match);
                        return (
                            <button 
                                key={def.id}
                                onClick={() => handleDefClick(def)}
                                disabled={isMatched || !selectedTerm}
                                className={`p-4 rounded-lg transition-all text-left border-2 ${
                                    isMatched ? 'bg-green-900/30 border-green-500/50 text-green-500 cursor-default' : 
                                    selectedTerm ? 'bg-slate-700 border-slate-500 hover:border-blue-400 hover:bg-slate-600 cursor-pointer text-slate-200' :
                                    'bg-slate-800 border-slate-700 text-slate-400 cursor-default'
                                }`}
                            >
                                {def.text}
                            </button>
                        )
                    })}
                </div>
            </div>
          </div>
      )}

      {step === 10 && (
        <div className="flex flex-col items-center animate-fade-in mt-4 w-full">
          <div className="flex items-start gap-3 bg-green-900/30 border border-green-500 p-4 rounded-lg mb-6 text-green-200 w-full">
            <CheckCircle className="shrink-0 mt-1" />
            <p><strong>Database diagnostics calibrated!</strong> You are ready to tackle the Normal Forms.</p>
          </div>
          <span className="inline-block bg-blue-900/50 text-blue-300 px-4 py-2 rounded-full font-bold uppercase tracking-widest border border-blue-500/50 mb-6">
            +1 Patch Token Earned
          </span>
          <ActionButton variant="success" icon={ArrowRight} onClick={() => completeRoom(2)}>
            Complete Mission & Return to Hub
          </ActionButton>
        </div>
      )}
    </RoomContainer>
  );
};

// ==========================================
// ROOM 3: THE STAIRCASE
// ==========================================
const Room3Staircase = ({ completeRoom, dropEfficiency }) => {
  const [currentStair, setCurrentStair] = useState(1);
  const [completedStairs, setCompletedStairs] = useState([]);

  const handleStairClick = (stairNum, isCorrect) => {
    if (isCorrect) {
      setCompletedStairs([...completedStairs, stairNum]);
      setCurrentStair(stairNum + 1);
    } else {
      dropEfficiency(5);
      alert("❌ Incorrect. Think about the specific dependencies required for this level.");
    }
  };

  const STAIR_DATA = [
    {
      level: 1,
      title: "1NF",
      teach: "1NF is the foundation. It requires that every column contains atomic values.",
      prompt: "To unlock 1NF and ensure atomic values, what type of anomaly must we eliminate?",
      options: [
        { text: "Partial Dependencies", isCorrect: false },
        { text: "Repeating Groups / Plural Attributes", isCorrect: true },
        { text: "Transitive Dependencies", isCorrect: false }
      ],
      rule: "1NF: Every column contains atomic values."
    },
    {
      level: 2,
      title: "2NF",
      teach: "You cannot be in 2NF without first being in 1NF. 2NF requires that no non-key attribute depends on only part of a composite key.",
      prompt: "Based on this rule, what must we eliminate to unlock 2NF?",
      options: [
        { text: "Transitive Dependencies", isCorrect: false },
        { text: "Partial Dependencies", isCorrect: true },
        { text: "Functional Dependencies", isCorrect: false }
      ],
      rule: "2NF: No non-key attributes depend on only part of a composite key."
    },
    {
      level: 3,
      title: "3NF",
      teach: "You cannot reach 3NF without being in 2NF. 3NF requires that all non-key columns depend on the key, the whole key, and nothing but the key. (No non-key should depend on another non-key).",
      prompt: "What is the final primary dependency to eliminate to reach 3NF?",
      options: [
        { text: "Transitive Dependencies", isCorrect: true },
        { text: "Multivalued Attributes", isCorrect: false },
        { text: "Simple Keys", isCorrect: false }
      ],
      rule: "3NF: All non-key columns depend on the whole key, and nothing but the key."
    },
    {
      level: 4,
      title: "BCNF",
      teach: "BCNF is a stricter version of 3NF. Sometimes a non-key attribute can act as a determinant for part of a candidate key. BCNF prevents this.",
      prompt: "What sneak attack does BCNF prevent?",
      options: [
        { text: "Tables with zero columns", isCorrect: false },
        { text: "Determinants that are not candidate keys", isCorrect: true }
      ],
      rule: "BCNF: Every determinant must be a candidate key."
    }
  ];

  return (
    <RoomContainer title="Room 3: Hierarchy of Normal Forms" subtitle="Normal forms are rules ensuring every attribute depends fully on the primary key." maxWidth="max-w-4xl">
      <div className="bg-slate-800 p-6 rounded-xl border border-blue-500/50 shadow-lg text-center mb-12">
        <p className="text-lg text-slate-200">
          <strong>Normal forms</strong> are just a set of rules to ensure that every attribute depends fully on the primary key only. 
          This helps reduce redundancy. Let's climb the hierarchy.
        </p>
      </div>

      <div className="flex flex-col-reverse gap-4 w-full pl-0 sm:pl-10">
        {STAIR_DATA.map((stair, index) => {
          const isCompleted = completedStairs.includes(stair.level);
          const isActive = currentStair === stair.level;
          const isLocked = !isCompleted && !isActive;
          const stairWidth = `${100 - (3 - index) * 15}%`; 

          return (
            <div 
              key={stair.level} 
              style={{ width: stairWidth }}
              className={`p-6 rounded-xl border-l-8 transition-all duration-500 shadow-lg
                ${isCompleted ? 'bg-green-900/20 border-green-500 border-t border-r border-b' : 
                  isActive ? 'bg-slate-800 border-blue-500 border-t border-r border-b shadow-[0_0_20px_rgba(56,189,248,0.2)]' : 
                  'bg-slate-800/50 border-slate-700 border-t border-r border-b opacity-50'}
              `}
            >
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl shrink-0
                  ${isCompleted ? 'bg-green-500 text-slate-900' : 
                    isActive ? 'bg-blue-500 text-slate-900' : 'bg-slate-700 text-slate-500'}
                `}>
                  {isCompleted ? <CheckCircle size={24} /> : stair.level}
                </div>
                <h3 className={`text-2xl font-bold ${isCompleted ? 'text-green-400' : isActive ? 'text-blue-400' : 'text-slate-500'}`}>
                  {stair.title}
                </h3>
              </div>

              {isActive && (
                <div className="animate-fade-in mt-4">
                  <p className="text-lg text-blue-200 mb-4 bg-slate-900 p-4 rounded-lg border border-slate-700">
                    <strong>Rule:</strong> {stair.teach}
                  </p>
                  <TaskBanner><strong>Task:</strong> {stair.prompt}</TaskBanner>
                  <div className="flex flex-col gap-3">
                    {stair.options.map((opt, i) => (
                      <button 
                        key={i}
                        onClick={() => handleStairClick(stair.level, opt.isCorrect)}
                        className="w-full text-left p-4 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors border border-slate-600 hover:border-blue-400"
                      >
                        {opt.text}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isCompleted && (
                <div className="animate-fade-in mt-2 p-4 bg-green-900/40 rounded-lg border border-green-500/30 text-green-200">
                  <div className="flex items-center gap-3 mb-2">
                    <Lock size={18} className="shrink-0" />
                    <span><strong>Secured:</strong> {stair.rule}</span>
                  </div>
                  <p className="text-sm text-green-100/80"><strong>Review:</strong> {stair.teach}</p>
                </div>
              )}

              {isLocked && (
                <div className="mt-2 text-slate-500 text-sm flex items-center gap-2">
                  <Lock size={14} /> Locked. Complete prerequisite normal forms first.
                </div>
              )}
            </div>
          );
        })}
      </div>

      {completedStairs.length === 4 && (
        <div className="flex flex-col items-center animate-fade-in mt-12 w-full p-8 bg-slate-800 rounded-xl border border-blue-500 shadow-[0_0_30px_rgba(56,189,248,0.2)]">
          <h3 className="text-2xl font-bold text-blue-400 mb-4">Foundation Secured!</h3>
          <p className="text-slate-300 text-center mb-6 max-w-2xl">
            You have successfully mapped the hierarchy. The diagnosis labs (Rooms 4-7) are now unlocked. You will be using these rules to identify specific anomalies in client data.
          </p>
          <span className="inline-block bg-blue-900/50 text-blue-300 px-6 py-3 rounded-full font-bold uppercase tracking-widest border border-blue-500/50 mb-8 shadow-lg">
            +1 Final Patch Token Earned
          </span>
          <ActionButton variant="success" icon={ArrowRight} onClick={() => completeRoom(3)}>
            Enter The Diagnosis Labs
          </ActionButton>
        </div>
      )}
    </RoomContainer>
  );
};

// ==========================================
// ROOM 4: MULTIVALUED MADNESS
// ==========================================
const Room4MultivaluedMadness = ({ completeRoom, dropEfficiency }) => {
  const [step, setStep] = useState(1);
  const [aiMessage, setAiMessage] = useState("");
  const [showStep1Hint, setShowStep1Hint] = useState(false);
  const [shuffledOptions, setShuffledOptions] = useState([]);

  useEffect(() => {
    if (step === 2) {
      const opts = [
        { id: 'A', text: "Yes, keeping everything in one table is faster.", isCorrect: false },
        { id: 'B', text: "No, it makes filtering for specific courses incredibly difficult.", isCorrect: true },
        { id: 'C', text: "Yes, it takes up less space on the disk.", isCorrect: false },
        { id: 'D', text: "No, because the student's name should be in a separate table to save space.", isCorrect: false, close: true }
      ].sort(() => 0.5 - Math.random());
      setShuffledOptions(opts);
    }
  }, [step]);

  const handleIdentification = (col) => {
    if (col === 'FullName') {
      setAiMessage(<span>🤖 <strong>AI Auditor:</strong> Wait! <code>FullName</code> is considered atomic here because it represents a single, indivisible concept (the student's name). Look for an attribute where multiple distinct values are lumped into one box.</span>);
    } else if (col === 'Courses') {
      setAiMessage(<span>✅ <strong>Correct.</strong> You found a plural attribute. Multiple distinct values are stuffed into one cell.</span>);
      setStep(2);
    } else {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>AI Auditor:</strong> Not quite. <code>{col}</code> holds a single, valid piece of data. Keep scanning.</span>);
    }
  };

  const handleMcq = (opt) => {
     if (opt.isCorrect) {
       setAiMessage(<span>✅ <strong>Spot on.</strong> Without atomic values, the database is inefficient to query and impossible to manage cleanly.</span>);
       setStep(3);
     } else if (opt.close) {
       dropEfficiency(5);
       setAiMessage(<span>🤖 <strong>AI Auditor:</strong> Close, but isolating the student's name isn't the primary reason. If we store multiple courses together, searching for all students in 'Math' requires complex string searching, and adding a new course to a student's list is a maintenance nightmare. We want our data to be easily queryable.</span>);
       setStep(3);
     } else {
       dropEfficiency(5);
       setAiMessage(<span>🤖 <strong>AI Auditor:</strong> Not exactly. If we store them together, searching for all students in 'Math' requires complex string searching, and adding a new course to a student's list is a maintenance nightmare. We want our data to be easily queryable.</span>);
       setStep(3);
     }
  };

  return (
    <RoomContainer title="Room 4: The Plurality Defect" subtitle="Identify the anomaly violating the First Normal Form (1NF).">
      <AIAuditor message={aiMessage} />
      
      {step <= 2 && (
        <div className="animate-fade-in bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl relative z-10 w-full">
          {step === 1 && (
            <TaskBanner>
              <div>
                <span><strong>Task 1:</strong> Auditor, we have a raw export from the registrar. Scan the table below and <strong>click on the column header</strong> that violates the 1st Normal Form.</span>
                {!showStep1Hint ? (
                  <button onClick={() => { setShowStep1Hint(true); dropEfficiency(2); alert("💡 Hint purchased for -2% Efficiency."); }} className="ml-4 text-xs bg-slate-700 hover:bg-slate-600 text-amber-300 px-3 py-1 rounded transition-colors">
                    Need a hint? (-2%)
                  </button>
                ) : (
                  <span className="ml-4 text-sm text-amber-300 animate-fade-in"><em>Hint: 1NF requires every attribute to be atomic, meaning it holds exactly one value per row. No lists!</em></span>
                )}
              </div>
            </TaskBanner>
          )}
          {step === 2 && <TaskBanner><strong>Task 2:</strong> You identified 'Courses' as a non-atomic attribute. Look at the data. <strong>Should we keep it as is?</strong></TaskBanner>}
          
          <div className="w-full bg-slate-900 rounded-lg overflow-hidden border border-slate-600 mb-6">
            <table className="w-full text-center">
              <thead className="bg-slate-700">
                <tr className="border-b border-slate-700">
                  {['StudentID', 'FullName', 'Status', 'Major', 'Courses'].map(h => (
                    <th key={h} className="p-0 border-r border-slate-600 last:border-0">
                      <button 
                        onClick={() => step === 1 ? handleIdentification(h) : null} 
                        disabled={step > 1}
                        className={`w-full p-4 font-bold transition-colors ${step === 1 ? 'text-slate-300 hover:text-white hover:bg-slate-600 cursor-pointer' : 'text-slate-400 cursor-default'}`}
                      >
                        {h}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-slate-300">
                <tr>
                  <td className="p-3 border-r border-slate-700">201</td>
                  <td className="p-3 border-r border-slate-700">Alice Smith</td>
                  <td className="p-3 border-r border-slate-700">Active</td>
                  <td className="p-3 border-r border-slate-700">CompSci</td>
                  <td className="p-3 font-semibold tracking-wide">Math, Physics, CompSci</td>
                </tr>
                <tr className="border-t border-slate-700">
                  <td className="p-3 border-r border-slate-700">202</td>
                  <td className="p-3 border-r border-slate-700">Bob Johnson</td>
                  <td className="p-3 border-r border-slate-700">Active</td>
                  <td className="p-3 border-r border-slate-700">Biology</td>
                  <td className="p-3 font-semibold tracking-wide">Chemistry</td>
                </tr>
              </tbody>
            </table>
          </div>

          {step === 2 && (
            <div className="flex flex-col gap-3">
              {shuffledOptions.map((opt) => (
                <MCQButton key={opt.id} onClick={() => handleMcq(opt)}>{opt.text}</MCQButton>
              ))}
            </div>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="animate-fade-in bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl relative z-20 mt-6 w-full">
          <p className="mb-6 text-lg text-slate-200">This is exactly what 1NF prohibits. To be in the First Normal Form, every column must be <strong>atomic</strong>—storing exactly one value per row. When we have lists like 'Math, Physics', we lose the ability to treat those items as individual pieces of data.</p>
          <ActionButton onClick={() => setStep(4)} icon={Wrench}>Apply Normalization (Split Table)</ActionButton>
        </div>
      )}

      {step === 4 && (
        <div className="animate-fade-in flex flex-col items-center mt-6 w-full">
          <h3 className="text-2xl font-bold text-green-400 mb-6 flex items-center gap-2"><CheckCircle /> First Normal Form Achieved</h3>
          <p className="mb-6 text-slate-300">The <code>Courses</code> were broken out into a new table. Now, every single course gets its own dedicated row!</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-8">
            <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-xl">
              <div className="bg-slate-700 px-4 py-2 font-bold text-slate-300 text-sm tracking-widest uppercase border-b border-slate-600">Student</div>
              <table className="w-full text-center text-sm">
                <thead className="bg-slate-800/50 text-slate-400">
                  <tr><th className="p-3 border-b border-slate-700">StudentID 🔑</th><th className="p-3 border-b border-slate-700">FullName</th><th className="p-3 border-b border-slate-700">Major</th></tr>
                </thead>
                <tbody className="text-slate-300 divide-y divide-slate-700">
                  <tr><td className="p-3">201</td><td className="p-3">Alice Smith</td><td className="p-3">CompSci</td></tr>
                  <tr><td className="p-3">202</td><td className="p-3">Bob Johnson</td><td className="p-3">Biology</td></tr>
                </tbody>
              </table>
            </div>

            <div className="bg-slate-800 rounded-xl overflow-hidden border border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.15)] relative">
              <div className="absolute top-0 right-0 bg-green-500 text-slate-900 text-xs font-bold px-2 py-1 rounded-bl-lg">NEW</div>
              <div className="bg-slate-700 px-4 py-2 font-bold text-slate-300 text-sm tracking-widest uppercase border-b border-slate-600">StudentCourse</div>
              <table className="w-full text-center text-sm">
                <thead className="bg-slate-800/50 text-slate-400">
                  <tr><th className="p-3 border-b border-slate-700 text-green-300">StudentID 🔑</th><th className="p-3 border-b border-slate-700 text-green-300">Course 🔑</th></tr>
                </thead>
                <tbody className="text-slate-300 divide-y divide-slate-700">
                  <tr className="bg-green-900/20"><td className="p-2 font-bold text-green-400">201</td><td className="p-2 font-bold text-green-400">Math</td></tr>
                  <tr className="bg-green-900/20"><td className="p-2 font-bold text-green-400">201</td><td className="p-2 font-bold text-green-400">Physics</td></tr>
                  <tr className="bg-green-900/20"><td className="p-2 font-bold text-green-400">201</td><td className="p-2 font-bold text-green-400">CompSci</td></tr>
                  <tr><td className="p-2">202</td><td className="p-2">Chemistry</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <ActionButton variant="success" onClick={() => completeRoom(4)} icon={ArrowRight}>Complete Diagnosis & Return</ActionButton>
        </div>
      )}
    </RoomContainer>
  );
};

// ==========================================
// ROOM 5: THE PART-TIME DEPENDENCY
// ==========================================
const Room5PartTimeDependency = ({ completeRoom, dropEfficiency }) => {
  const [step, setStep] = useState(1);
  const [aiMessage, setAiMessage] = useState("");
  const [identifiedPKs, setIdentifiedPKs] = useState([]);
  const [shuffledOptions, setShuffledOptions] = useState([]);

  useEffect(() => {
    if (step === 3) {
      const opts = [
        { id: 'A', text: "It creates a repeating group of data inside a single cell.", isCorrect: false },
        { id: 'B', text: "If a course name changes, we have to update it on every single professor's assignment row, risking inconsistencies.", isCorrect: true },
        { id: 'C', text: "It prevents us from assigning two professors to the same room.", isCorrect: false },
        { id: 'D', text: "Because CourseName should be its own Primary Key.", isCorrect: false, close: true }
      ].sort(() => 0.5 - Math.random());
      setShuffledOptions(opts);
    }
  }, [step]);

  const handleStep1Identification = (col) => {
    if (col === 'ProfID' || col === 'CourseID') {
      if (!identifiedPKs.includes(col)) {
        const newPKs = [...identifiedPKs, col];
        setIdentifiedPKs(newPKs);
        if (newPKs.length === 2) {
          setAiMessage(<span>✅ <strong>Composite Key Identified.</strong> It takes both the Professor and the Course to identify a specific assignment. Let's move to 2NF analysis.</span>);
          setTimeout(() => { setStep(2); setAiMessage(""); }, 4000);
        }
      }
    } else {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>AI Auditor:</strong> <code>{col}</code> cannot uniquely identify a course assignment on its own. We need the combination of identifiers that guarantees a unique row. Look for the Primary Keys.</span>);
    }
  };

  const handleStep2Diagnosis = (col) => {
    if (col === 'ProfID' || col === 'CourseID') return;
    if (col === 'CourseName') {
      setAiMessage(<span>✅ <strong>Great catch!</strong> The <code>CourseName</code> depends entirely on the <code>CourseID</code>. It doesn't matter who the professor is; Course CS101 is always 'Intro to Coding'. That is a Partial Dependency.</span>);
      setStep(3);
    } else {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>AI Auditor:</strong> <code>{col}</code> depends on the entire assignment, not just one piece. Different professors might teach the exact same course in different rooms or semesters. Keep looking for an attribute that only needs ONE of the keys to be known.</span>);
    }
  };

  const handleMcq = (opt) => {
    if (opt.isCorrect) {
      setAiMessage(<span>✅ <strong>Exactly.</strong> Partial dependencies cause massive duplication and risk dangerous data anomalies during updates.</span>);
      setStep(4);
    } else if (opt.close) {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>AI Auditor:</strong> Close! CourseName will eventually need its own table, but it's not a Primary Key in the context of the course assignment. The main structural flaw is the risk of update anomalies.</span>);
    } else {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>AI Auditor:</strong> Incorrect. Think about what happens if the Computer Science department decides to rename 'CS101' to 'Basics of Coding'. If 20 professors teach it, how many rows do we have to manually update?</span>);
    }
  };

  return (
    <RoomContainer title="Room 5: Composite Realignment" subtitle="Diagnose and eliminate partial dependencies to achieve 2NF.">
      <AIAuditor message={aiMessage} />

      {step <= 2 && (
        <div className="animate-fade-in bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl relative z-10 w-full">
          {step === 1 && <TaskBanner><strong>Task 1:</strong> Auditor, the university scheduling system is experiencing severe data duplication. Review the table below. First, identify the composite Primary Key. <strong>Click the column headers that combine to uniquely identify a specific course assignment.</strong></TaskBanner>}
          {step === 2 && <TaskBanner><strong>Task 2:</strong> To achieve the Second Normal Form (2NF), no non-key attribute can depend on only <em>part</em> of a composite key. <strong>Click on the column header that violates 2NF.</strong></TaskBanner>}
          
          <div className="w-full bg-slate-900 rounded-lg overflow-hidden border border-slate-600 mb-2">
            <table className="w-full text-center">
              <thead className="bg-slate-700">
                <tr>
                  {['ProfID', 'CourseID', 'CourseName', 'Semester', 'RoomNo'].map(h => {
                    const isIdentifiedPK = identifiedPKs.includes(h);
                    return (
                      <th key={h} className="p-0 border-r border-slate-600 last:border-0">
                        <button 
                          onClick={() => step === 1 ? handleStep1Identification(h) : handleStep2Diagnosis(h)}
                          disabled={(step === 1 && isIdentifiedPK) || (step === 2 && isIdentifiedPK)}
                          className={`w-full p-4 font-bold transition-colors flex justify-center items-center gap-2 ${
                            isIdentifiedPK ? 'text-amber-400 cursor-default bg-slate-800' : 
                            step === 1 ? 'text-slate-300 hover:bg-blue-600 hover:text-white cursor-pointer' :
                            step === 2 ? 'text-slate-300 hover:bg-amber-600 hover:text-white cursor-pointer' :
                            'text-slate-400 cursor-default'
                          }`}
                        >
                          {h} {isIdentifiedPK && <span>🔑</span>}
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="text-slate-300">
                <tr><td className="p-3 border-r border-slate-700">P01</td><td className="p-3 border-r border-slate-700">CS101</td><td className="p-3 border-r border-slate-700 font-semibold">Intro to Coding</td><td className="p-3 border-r border-slate-700">Fall</td><td className="p-3">101A</td></tr>
                <tr className="border-t border-slate-700"><td className="p-3 border-r border-slate-700">P02</td><td className="p-3 border-r border-slate-700">CS101</td><td className="p-3 border-r border-slate-700 font-semibold">Intro to Coding</td><td className="p-3 border-r border-slate-700">Fall</td><td className="p-3">102B</td></tr>
                <tr className="border-t border-slate-700"><td className="p-3 border-r border-slate-700">P01</td><td className="p-3 border-r border-slate-700">MA200</td><td className="p-3 border-r border-slate-700 font-semibold">Calculus</td><td className="p-3 border-r border-slate-700">Spring</td><td className="p-3">204C</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="animate-fade-in bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl mt-6 relative z-10 w-full">
          <TaskBanner><strong>Task 3:</strong> Now that you found the partial dependency, why do you think this is a critical structural flaw?</TaskBanner>
          <div className="flex flex-col gap-3">
            {shuffledOptions.map((opt) => (
              <MCQButton key={opt.id} onClick={() => handleMcq(opt)}>{opt.text}</MCQButton>
            ))}
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="animate-fade-in bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl mt-6 relative z-20 w-full">
          <p className="mb-6 text-lg text-slate-200">By adhering to 2NF, we ensure that every non-key column depends on the <strong>whole</strong> primary key. This eliminates the Update Anomalies caused by partial dependencies.</p>
          <ActionButton onClick={() => setStep(5)} icon={Wrench}>Apply Normalization (Split Tables)</ActionButton>
        </div>
      )}

      {step === 5 && (
        <div className="animate-fade-in flex flex-col items-center mt-6 w-full">
          <h3 className="text-2xl font-bold text-green-400 mb-6 flex items-center gap-2"><CheckCircle /> Second Normal Form Achieved</h3>
          <p className="mb-6 text-slate-300"><code>CourseName</code> was broken off into its own table, taking a copy of <code>CourseID</code> to act as the primary key. Now, if "Intro to Coding" changes its name, we only update it in <strong>one</strong> place!</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-8">
            <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-xl">
              <div className="bg-slate-700 px-4 py-2 font-bold text-slate-300 text-sm tracking-widest uppercase border-b border-slate-600">CourseAssignment</div>
              <table className="w-full text-center text-sm">
                <thead className="bg-slate-800/50 text-slate-400">
                  <tr><th className="p-3 border-b border-slate-700">ProfID 🔑</th><th className="p-3 border-b border-slate-700">CourseID 🔑</th><th className="p-3 border-b border-slate-700">Semester</th><th className="p-3 border-b border-slate-700">RoomNo</th></tr>
                </thead>
                <tbody className="text-slate-300 divide-y divide-slate-700">
                  <tr><td className="p-3">P01</td><td className="p-3">CS101</td><td className="p-3">Fall</td><td className="p-3">101A</td></tr>
                  <tr><td className="p-3">P02</td><td className="p-3">CS101</td><td className="p-3">Fall</td><td className="p-3">102B</td></tr>
                  <tr><td className="p-3">P01</td><td className="p-3">MA200</td><td className="p-3">Spring</td><td className="p-3">204C</td></tr>
                </tbody>
              </table>
            </div>

            <div className="bg-slate-800 rounded-xl overflow-hidden border border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.15)] relative h-fit">
              <div className="absolute top-0 right-0 bg-green-500 text-slate-900 text-xs font-bold px-2 py-1 rounded-bl-lg">NEW</div>
              <div className="bg-slate-700 px-4 py-2 font-bold text-slate-300 text-sm tracking-widest uppercase border-b border-slate-600">Course</div>
              <table className="w-full text-center text-sm">
                <thead className="bg-slate-800/50 text-slate-400">
                  <tr><th className="p-3 border-b border-slate-700 text-green-300">CourseID 🔑</th><th className="p-3 border-b border-slate-700 text-green-300">CourseName</th></tr>
                </thead>
                <tbody className="text-slate-300 divide-y divide-slate-700">
                  <tr className="bg-green-900/20"><td className="p-3 font-bold text-green-400">CS101</td><td className="p-3 font-bold text-green-400">Intro to Coding</td></tr>
                  <tr className="bg-green-900/20"><td className="p-3 font-bold text-green-400">MA200</td><td className="p-3 font-bold text-green-400">Calculus</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <ActionButton variant="success" onClick={() => completeRoom(5)} icon={ArrowRight}>Complete Diagnosis & Return</ActionButton>
        </div>
      )}
    </RoomContainer>
  );
};

// ==========================================
// ROOM 6: THE TRANSITIVE TREK
// ==========================================
const Room6TransitiveTrek = ({ completeRoom, dropEfficiency }) => {
  const [step, setStep] = useState(1);
  const [aiMessage, setAiMessage] = useState("");
  const [dependents, setDependents] = useState([]);
  const [shuffledOptions, setShuffledOptions] = useState([]);

  useEffect(() => {
    if (step === 4) {
      const opts = [
        { id: 'A', text: "It causes a partial dependency because the primary key is composite.", isCorrect: false },
        { id: 'B', text: "If an author moves to a new country, we have to manually update every single book they've ever written in our database.", isCorrect: true },
        { id: 'C', text: "It creates a repeating group of authors in a single cell.", isCorrect: false },
        { id: 'D', text: "Because it prevents a book from having multiple authors.", isCorrect: false, close: true }
      ].sort(() => 0.5 - Math.random());
      setShuffledOptions(opts);
    }
  }, [step]);

  const handlePkSelect = (col) => {
    if (col === 'ISBN') {
      setStep(2);
    } else {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>AI Auditor:</strong> Incorrect. Which column provides a unique identifier for a specific published book?</span>);
    }
  };

  const handleDeterminantSelect = (col) => {
    if (col === 'ISBN') return;
    if (col === 'AuthorID') {
      setAiMessage(<span>✅ <strong>Excellent!</strong> <code>AuthorID</code> is a non-key attribute, but it determines the author's name and country. This is the root of our transitive dependency.</span>);
      setStep(3);
    } else {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>AI Auditor:</strong> Not quite. Does a <code>{col}</code> dictate who the author is? No. We are looking for an ID or code that acts as a mini-primary key for other columns.</span>);
    }
  };

  const handleDependentSelect = (col) => {
    if (col === 'AuthorName' || col === 'AuthorCountry') {
      if (!dependents.includes(col)) {
        const newDeps = [...dependents, col];
        setDependents(newDeps);
        if (newDeps.length === 2) {
          setAiMessage("");
          setStep(4);
        }
      }
    } else {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>AI Auditor:</strong> Look for the data that belongs to the Author, not the Book.</span>);
    }
  };

  const handleMcq = (opt) => {
    if (opt.isCorrect) {
      setAiMessage(<span>✅ <strong>Exactly.</strong> Plus, right now, we can't even store an author in our system unless they have written a book! By applying 3NF, we isolate those non-key dependencies.</span>);
      setStep(5);
    } else if (opt.close) {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>AI Auditor:</strong> Close, but a linking table is used to solve many-to-many relationships (like multiple authors for a book). The primary danger of <em>this specific</em> 3NF violation is a massive update anomaly.</span>);
    } else {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>AI Auditor:</strong> Incorrect. Repeating groups are a 1NF violation, and partial dependencies require a composite key (which we don't have here). Think about data updates.</span>);
    }
  };

  return (
    <RoomContainer title="Room 6: Non-Key Interference" subtitle="Identify hidden determinants to achieve Third Normal Form (3NF).">
      <AIAuditor message={aiMessage} />

      {step <= 3 && (
        <div className="animate-fade-in bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl relative z-10 w-full">
          {step === 1 && <TaskBanner><strong>Task 1:</strong> Auditor, the library's database is bloated. First, identify the Primary Key. <strong>Find the primary key.</strong></TaskBanner>}
          {step === 2 && <TaskBanner><strong>Task 2:</strong> To achieve Third Normal Form (3NF), no non-key attribute can depend on another non-key attribute. <strong>Click on the non-key attribute that is secretly acting like a primary key for other columns.</strong></TaskBanner>}
          {step === 3 && <TaskBanner><strong>Task 3:</strong> Now, which columns are depending on <code>AuthorID</code> instead of directly on the <code>ISBN</code>? <strong>Click all the dependent columns.</strong></TaskBanner>}
          
          <div className="w-full bg-slate-900 rounded-lg overflow-hidden border border-slate-600 mb-2">
            <table className="w-full text-center">
              <thead className="bg-slate-700">
                <tr>
                  {['ISBN', 'Title', 'AuthorID', 'AuthorName', 'AuthorCountry'].map(h => {
                    const isPk = h === 'ISBN' && step > 1;
                    const isDet = h === 'AuthorID' && step > 2;
                    const isDep = dependents.includes(h);
                    return (
                      <th key={h} className="p-0 border-r border-slate-600 last:border-0 relative">
                        <button 
                          onClick={() => {
                            if (step === 1) handlePkSelect(h);
                            else if (step === 2) handleDeterminantSelect(h);
                            else if (step === 3 && !isPk && !isDet) handleDependentSelect(h);
                          }}
                          disabled={isPk || isDet || isDep}
                          className={`w-full p-4 font-bold transition-colors flex justify-center items-center gap-2 ${
                            isPk ? 'text-amber-400 cursor-default bg-slate-800' :
                            isDet ? 'text-red-400 cursor-default bg-red-900/20' :
                            isDep ? 'text-red-300 cursor-default bg-red-900/10' :
                            step === 1 ? 'text-slate-300 hover:bg-blue-600 hover:text-white cursor-pointer' :
                            step === 2 ? 'text-slate-300 hover:bg-red-600 hover:text-white cursor-pointer' :
                            step === 3 ? 'text-slate-300 hover:bg-red-500 hover:text-white cursor-pointer' :
                            'text-slate-400 cursor-default'
                          }`}
                        >
                          {h} 
                          {isPk && <span>🔑</span>}
                          {isDet && <Target size={16} className="text-red-400" />}
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="text-slate-300">
                <tr><td className="p-3 border-r border-slate-700">978-A</td><td className="p-3 border-r border-slate-700 font-semibold">The Great DB</td><td className="p-3 border-r border-slate-700">A01</td><td className="p-3 border-r border-slate-700">John Smith</td><td className="p-3">UK</td></tr>
                <tr className="border-t border-slate-700"><td className="p-3 border-r border-slate-700">978-B</td><td className="p-3 border-r border-slate-700 font-semibold">SQL Mastery</td><td className="p-3 border-r border-slate-700">A01</td><td className="p-3 border-r border-slate-700">John Smith</td><td className="p-3">UK</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="animate-fade-in bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl mt-6 relative z-10 w-full">
          <TaskBanner><strong>Task 4:</strong> Why is this specific dependency structure dangerous for the library's data?</TaskBanner>
          <div className="flex flex-col gap-3">
            {shuffledOptions.map((opt) => (
              <MCQButton key={opt.id} onClick={() => handleMcq(opt)}>{opt.text}</MCQButton>
            ))}
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="animate-fade-in bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl mt-6 relative z-20 w-full">
          <p className="mb-6 text-lg text-slate-200">By isolating the transitive dependencies, we ensure the Author data is stored perfectly once, and the Book table simply references it using a Foreign Key.</p>
          <ActionButton onClick={() => setStep(6)} icon={Wrench}>Apply Normalization (Split Tables)</ActionButton>
        </div>
      )}

      {step === 6 && (
        <div className="animate-fade-in flex flex-col items-center mt-6 w-full">
          <h3 className="text-2xl font-bold text-green-400 mb-6 flex items-center gap-2"><CheckCircle /> Third Normal Form Achieved</h3>
          <p className="mb-6 text-slate-300 text-center">The Author data broke off into a new table. <code>AuthorID</code> remains in the Book table as a <strong>Foreign Key</strong> (🔗), acting as the bridge between them.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-8">
            <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-xl">
              <div className="bg-slate-700 px-4 py-2 font-bold text-slate-300 text-sm tracking-widest uppercase border-b border-slate-600">Book</div>
              <table className="w-full text-center text-sm">
                <thead className="bg-slate-800/50 text-slate-400">
                  <tr><th className="p-3 border-b border-slate-700">ISBN 🔑</th><th className="p-3 border-b border-slate-700">Title</th><th className="p-3 border-b border-slate-700 text-blue-300">AuthorID 🔗</th></tr>
                </thead>
                <tbody className="text-slate-300 divide-y divide-slate-700">
                  <tr><td className="p-3">978-A</td><td className="p-3">The Great DB</td><td className="p-3 text-blue-300">A01</td></tr>
                  <tr><td className="p-3">978-B</td><td className="p-3">SQL Mastery</td><td className="p-3 text-blue-300">A01</td></tr>
                </tbody>
              </table>
            </div>

            <div className="bg-slate-800 rounded-xl overflow-hidden border border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.15)] relative h-fit">
              <div className="absolute top-0 right-0 bg-green-500 text-slate-900 text-xs font-bold px-2 py-1 rounded-bl-lg">NEW</div>
              <div className="bg-slate-700 px-4 py-2 font-bold text-slate-300 text-sm tracking-widest uppercase border-b border-slate-600">Author</div>
              <table className="w-full text-center text-sm">
                <thead className="bg-slate-800/50 text-slate-400">
                  <tr><th className="p-3 border-b border-slate-700 text-green-300">AuthorID 🔑</th><th className="p-3 border-b border-slate-700 text-green-300">AuthorName</th><th className="p-3 border-b border-slate-700 text-green-300">AuthorCountry</th></tr>
                </thead>
                <tbody className="text-slate-300 divide-y divide-slate-700">
                  <tr className="bg-green-900/20"><td className="p-3 font-bold text-green-400">A01</td><td className="p-3 font-bold text-green-400">John Smith</td><td className="p-3 font-bold text-green-400">UK</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <ActionButton variant="success" onClick={() => completeRoom(6)} icon={ArrowRight}>Complete Diagnosis & Return</ActionButton>
        </div>
      )}
    </RoomContainer>
  );
};

// ==========================================
// ROOM 7: THE SNEAK ATTACK
// ==========================================
const Room7BCNFSneakAttack = ({ completeRoom, dropEfficiency }) => {
  const [step, setStep] = useState(1);
  const [aiMessage, setAiMessage] = useState("");
  const [currentSelection, setCurrentSelection] = useState([]);
  const [foundKeys, setFoundKeys] = useState([]);

  const handleHeaderClick = (col) => {
    if (step === 1) {
      setCurrentSelection(prev => prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]);
    } else if (step === 3) {
      if (col === 'DoctorID') {
        setAiMessage(
          <span>
            🤖 <strong>Remember:</strong> 1NF, 2NF, and 3NF only restrict <em>non-key</em> attributes. But here, DoctorID (part of a candidate key) is determining Specialty (part of our primary key).<br/><br/>
            <strong>The essence of BCNF:</strong> If you are able to determine an attribute, you should be able to determine ALL other attributes in the table (aka being a candidate key).<br/><br/>
            Can DoctorID alone determine the PatientID? No! Therefore, it is a determinant, but it is NOT a candidate key by itself. This violates BCNF.
          </span>
        );
        setStep(4);
      } else {
        dropEfficiency(5);
        setAiMessage(<span>🤖 <strong>AI Auditor:</strong> Not quite. Which attribute dictates another attribute, causing the massive duplication we see in the table?</span>);
      }
    }
  };

  const submitCandidateKey = () => {
    const keyString = currentSelection.slice().sort().join(',');
    if (keyString === 'PatientID,Specialty' || keyString === 'DoctorID,PatientID') {
        if (!foundKeys.includes(keyString)) {
            const newKeys = [...foundKeys, keyString];
            setFoundKeys(newKeys);
            setCurrentSelection([]);
            if (newKeys.length === 2) {
                setAiMessage(<span>✅ <strong>Spot on!</strong> We have <strong>overlapping candidate keys</strong>. Because a Doctor only practices one Specialty, knowing the Patient and the Doctor is just as unique as knowing the Patient and the Specialty.</span>);
                setStep(2);
            } else {
                setAiMessage(<span>✅ <strong>Valid Candidate Key Found!</strong> (1/2) Now find the other combination that guarantees a unique row.</span>);
            }
        } else {
            setAiMessage(<span>🤖 You already found that key.</span>);
            setCurrentSelection([]);
        }
    } else {
        dropEfficiency(5);
        setAiMessage(<span>🤖 <strong>Incorrect.</strong> Does <code>[{currentSelection.join(', ')}]</code> guarantee exactly ONE unique row? Check the rules again.</span>);
        setCurrentSelection([]);
    }
  };

  const handleHighestForm = (ans) => {
    if (ans === '3NF') {
      setAiMessage(<span>✅ <strong>Correct!</strong> It passes 1NF (all atomic). It passes 2NF (DoctorID requires both Patient and Specialty to be assigned). And it passes 3NF! Since there is only one non-key attribute, it is impossible for a non-key to determine another non-key.</span>);
      setStep(3);
    } else if (ans === 'BCNF') {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>AI Auditor:</strong> Look closely at the rules. Are there any update anomalies waiting to happen? If so, it fails BCNF.</span>);
    } else {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>AI Auditor:</strong> It's actually higher than that. The only non-key attribute is DoctorID. Does it violate any 1NF, 2NF, or 3NF rules?</span>);
    }
  };

  return (
    <RoomContainer title="Room 7: The Determinant Anomaly" subtitle="Discover the overlapping key trap of Boyce-Codd Normal Form (BCNF)." maxWidth="max-w-4xl">
      <AIAuditor message={aiMessage} />

      {step <= 3 && (
        <div className="animate-fade-in bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl relative z-10 w-full">
          <p className="mb-4 text-blue-200"><strong>The Narrative:</strong> Auditor, the city clinic's appointment system is experiencing update anomalies despite passing standard normalization checks. Read the clinic's business rules carefully.</p>
          <ul className="list-disc pl-5 mb-6 text-slate-300 space-y-2 bg-slate-900 p-4 rounded border border-slate-600">
            <li>A Patient can require treatment in multiple Specialties (e.g., Cardiology, Neurology).</li>
            <li>Each Specialty has multiple Doctors available.</li>
            <li>A Doctor practices <em>only one</em> Specialty.</li>
            <li>A Patient is assigned exactly one Doctor per Specialty.</li>
          </ul>
          
          {step === 1 && (
            <div className="mb-6 w-full">
              <TaskBanner><strong>Task 1:</strong> Based on the rules above, identify ALL composite sets of columns that could act as a Primary Key (guaranteeing we find exactly one specific row). <strong>Click the column headers to build a key, then submit. Find both valid pairs.</strong></TaskBanner>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
                 <div className={`p-4 border-2 border-dashed rounded-xl font-bold flex-1 text-center transition-colors ${foundKeys.includes('PatientID,Specialty') ? 'bg-amber-900/40 border-amber-500 text-amber-300' : 'border-slate-600 text-slate-500'}`}>
                    {foundKeys.includes('PatientID,Specialty') ? '[PatientID, Specialty]' : '[ ? Candidate Key 1 ]'}
                 </div>
                 <div className={`p-4 border-2 border-dashed rounded-xl font-bold flex-1 text-center transition-colors ${foundKeys.includes('DoctorID,PatientID') ? 'bg-amber-900/40 border-amber-500 text-amber-300' : 'border-slate-600 text-slate-500'}`}>
                    {foundKeys.includes('DoctorID,PatientID') ? '[PatientID, DoctorID]' : '[ ? Candidate Key 2 ]'}
                 </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="mb-6 w-full">
               <p className="mb-4 text-slate-300">Let's officially pick <strong>[PatientID, Specialty]</strong> as our Primary Key. That leaves <code>DoctorID</code> as our ONLY non-key attribute.</p>
               <TaskBanner><strong>Task 2:</strong> What is the highest form this table can be in?</TaskBanner>
            </div>
          )}

          {step === 3 && (
            <div className="mb-6 w-full">
               <p className="mb-4 text-slate-300">Our table passed up to 3NF. But look at the data: Dr. House (Neurology) is listed 15 times for 15 different patients. If Dr. House switches his specialty to Diagnostics, how many rows do we have to update? 15! We still have a massive update anomaly.</p>
               <TaskBanner><strong>Task 3:</strong> What is causing this? Click the column that is secretly dictating another column.</TaskBanner>
            </div>
          )}

          <div className="w-full bg-slate-900 rounded-lg overflow-hidden border border-slate-600 mb-4">
            <table className="w-full text-center">
              <thead className="bg-slate-700">
                <tr>
                  {['PatientID', 'Specialty', 'DoctorID'].map(h => (
                    <th key={h} className="p-0 border-r border-slate-600 last:border-0">
                      <button 
                        onClick={() => handleHeaderClick(h)}
                        disabled={step === 2}
                        className={`w-full p-4 font-bold transition-colors ${
                          step === 1 && currentSelection.includes(h) ? 'bg-amber-600 text-white' :
                          step === 1 ? 'text-slate-300 hover:bg-slate-600 cursor-pointer' :
                          step === 3 ? 'text-slate-300 hover:bg-red-600 hover:text-white cursor-pointer' :
                          'text-slate-400 cursor-default'
                        }`}
                      >
                        {h} {step >= 2 && ['PatientID', 'Specialty'].includes(h) && '🔑'}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-slate-300">
                <tr><td className="p-3 border-r border-slate-700">1001</td><td className="p-3 border-r border-slate-700 text-amber-300">Neurology</td><td className="p-3 text-red-300 font-bold">Dr. House</td></tr>
                <tr className="border-t border-slate-700"><td className="p-3 border-r border-slate-700">1002</td><td className="p-3 border-r border-slate-700 text-amber-300">Neurology</td><td className="p-3 text-red-300 font-bold">Dr. House</td></tr>
                <tr className="border-t border-slate-700"><td className="p-3 border-r border-slate-700">1003</td><td className="p-3 border-r border-slate-700 text-amber-300">Neurology</td><td className="p-3 text-red-300 font-bold">Dr. House</td></tr>
              </tbody>
            </table>
          </div>

          {step === 1 && currentSelection.length > 0 && (
             <div className="flex justify-center animate-fade-in">
               <button onClick={submitCandidateKey} className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow-lg">Submit Candidate Key</button>
             </div>
          )}

          {step === 2 && (
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4 justify-center animate-fade-in mt-4">
              {['1NF', '2NF', '3NF', 'BCNF'].map(form => (
                <button 
                  key={form}
                  onClick={() => handleHighestForm(form)}
                  className="px-6 py-3 bg-slate-700 hover:bg-slate-600 font-bold rounded-lg transition-colors border border-slate-600 text-center"
                >
                  {form}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {step === 4 && (
        <div className="animate-fade-in bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl mt-6 relative z-20 w-full">
          <p className="mb-6 text-lg text-slate-200">The determinant (<code>DoctorID</code>) needs to break off with its dependent (<code>Specialty</code>) to eliminate the overlapping candidate key trap.</p>
          <ActionButton onClick={() => setStep(5)} icon={Wrench}>Apply BCNF Normalization</ActionButton>
        </div>
      )}

      {step === 5 && (
        <div className="animate-fade-in flex flex-col items-center mt-6 w-full">
          <h3 className="text-2xl font-bold text-green-400 mb-6 flex items-center gap-2"><CheckCircle /> Boyce-Codd Normal Form Achieved</h3>
          <p className="mb-6 text-slate-300 text-center">The determinant (<code>DoctorID</code>) broke off with its dependent (<code>Specialty</code>) into a new table. Now Dr. House's specialty is stored exactly once!</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-8">
            <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-xl">
              <div className="bg-slate-700 px-4 py-2 font-bold text-slate-300 text-sm tracking-widest uppercase border-b border-slate-600">PatientDoctor</div>
              <table className="w-full text-center text-sm">
                <thead className="bg-slate-800/50 text-slate-400">
                  <tr><th className="p-3 border-b border-slate-700">PatientID 🔑</th><th className="p-3 border-b border-slate-700 text-blue-300">DoctorID 🔑🔗</th></tr>
                </thead>
                <tbody className="text-slate-300 divide-y divide-slate-700">
                  <tr><td className="p-3">1001</td><td className="p-3 text-blue-300">Dr. House</td></tr>
                  <tr><td className="p-3">1002</td><td className="p-3 text-blue-300">Dr. House</td></tr>
                  <tr><td className="p-3">1003</td><td className="p-3 text-blue-300">Dr. House</td></tr>
                </tbody>
              </table>
            </div>

            <div className="bg-slate-800 rounded-xl overflow-hidden border border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.15)] relative h-fit">
              <div className="absolute top-0 right-0 bg-green-500 text-slate-900 text-xs font-bold px-2 py-1 rounded-bl-lg">NEW</div>
              <div className="bg-slate-700 px-4 py-2 font-bold text-slate-300 text-sm tracking-widest uppercase border-b border-slate-600">Doctor</div>
              <table className="w-full text-center text-sm">
                <thead className="bg-slate-800/50 text-slate-400">
                  <tr><th className="p-3 border-b border-slate-700 text-green-300">DoctorID 🔑</th><th className="p-3 border-b border-slate-700 text-green-300">Specialty</th></tr>
                </thead>
                <tbody className="text-slate-300 divide-y divide-slate-700">
                  <tr className="bg-green-900/20"><td className="p-3 font-bold text-green-400">Dr. House</td><td className="p-3 font-bold text-green-400">Neurology</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <ActionButton variant="success" onClick={() => completeRoom(7)} icon={CheckCircle}>Finish Audit</ActionButton>
        </div>
      )}
    </RoomContainer>
  );
};

// ==========================================
// ROOM 8: THE TRIAGE CENTER
// ==========================================
const TRIAGE_CASES_R8 = [
  { id: 'A', target: '1NF', table: 'ProjectRoster', rule: 'A table tracking employee project assignments.', data: { headers: ['EmpID', 'Name', 'Projects'], rows: [['101', 'Alice', 'Alpha, Omega'], ['102', 'Bob', 'Beta']]}, hint: "Look at the Projects column. Are those values atomic?" },
  { id: 'B', target: '2NF', table: 'OrderDetails', rule: 'An order line item tracking quantities. Product names are fixed by the manufacturer.', data: { headers: ['OrderID 🔑', 'ProdID 🔑', 'Qty', 'ProdName'], rows: [['O-55', 'P-99', '2', 'Laptop'], ['O-56', 'P-99', '5', 'Laptop']]}, hint: "Does the ProdName change based on the OrderID, or just the ProdID?" },
  { id: 'C', target: '3NF', table: 'VehicleInventory', rule: 'Tracking cars on specific lots. A dealership only operates in one city.', data: { headers: ['VIN 🔑', 'Make', 'DealerID', 'City'], rows: [['V123', 'Ford', 'D01', 'Dallas'], ['V456', 'Honda', 'D01', 'Dallas']]}, hint: "If a Dealer moves, their City changes. Does City depend directly on the VIN, or on the DealerID?" },
  { id: 'D', target: 'BCNF', table: 'ClientBooking', rule: 'Clients book specific services. A specialist only provides ONE type of service. A client only sees one specialist per service type.', data: { headers: ['ClientID 🔑', 'Service 🔑', 'Specialist'], rows: [['C01', 'Massage', 'Sarah'], ['C02', 'Massage', 'Sarah']]}, hint: "A Specialist determines the Service, but is Specialist a candidate key?" },
  { id: 'E', target: '2NF', table: 'StudentCourseGrade', rule: 'Tracking student grades. The number of credits a course is worth does not change based on who is taking it.', data: { headers: ['StudentID 🔑', 'CourseID 🔑', 'Grade', 'CourseCredits'], rows: [['S12', 'CS101', 'A', '3'], ['S15', 'CS101', 'B', '3']]}, hint: "Do CourseCredits depend on the Student taking the course?" },
  { id: 'F', target: '3NF', table: 'EmployeeDepartment', rule: 'Tracking employee info. Every department has one central phone number.', data: { headers: ['EmpID 🔑', 'Name', 'DeptCode', 'DeptPhone'], rows: [['E99', 'Jim', 'HR', '555-0199'], ['E88', 'Pam', 'HR', '555-0199']]}, hint: "Does the DeptPhone belong to the Employee, or the Department?" }
];

const Room8TriageCenter = ({ completeRoom, dropEfficiency }) => {
  const [cases, setCases] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(120);
  const [isActive, setIsActive] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [successLock, setSuccessLock] = useState(false);

  useEffect(() => {
    const shuffled = [...TRIAGE_CASES_R8].sort(() => 0.5 - Math.random());
    setCases(shuffled.slice(0, 3));
  }, []);

  useEffect(() => {
    let interval = null;
    if (isActive && !completed && timeLeft > 0 && !successLock) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          if ((120 - prev + 1) % 20 === 0) {
            dropEfficiency(2);
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, completed, timeLeft, dropEfficiency, successLock]);

  const handleStart = () => {
    setIsActive(true);
    setAiMessage(<span>Rapid diagnostic triage initiated. Identify the target normal form for each schema. Speed and accuracy are paramount.</span>);
  };

  const handleStamp = (nf) => {
    const currentCase = cases[currentIdx];
    if (nf === currentCase.target) {
      setSuccessLock(true);
      setAiMessage(<span>✅ <strong>Correct!</strong> Diagnosis logged. Securing next case...</span>);
      setTimeout(() => {
        if (currentIdx === 2) {
          setCompleted(true);
          setAiMessage(<span>🏆 <strong>Triage Complete.</strong> Excellent work under pressure.</span>);
        } else {
          setCurrentIdx(prev => prev + 1);
          setTimeLeft(120);
          setSuccessLock(false);
          setAiMessage("");
        }
      }, 1500);
    } else {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>BZZT.</strong> Incorrect diagnosis (-5%). {currentCase.hint}</span>);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (!isActive) {
    return (
      <RoomContainer title="Room 8: The Classification Protocol" subtitle="High-Velocity Schema Audit" maxWidth="max-w-3xl">
        <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 shadow-xl text-center mt-4 animate-fade-in w-full">
          <Timer className="w-16 h-16 text-amber-500 mx-auto mb-4" />
          <p className="text-lg text-slate-300 leading-relaxed mb-6">
            Auditor, we have a backlog of schemas needing immediate diagnosis. You will face 3 random cases.
          </p>
          <ul className="text-left text-slate-300 mb-8 space-y-2 bg-slate-900 p-4 rounded border border-slate-600 inline-block mx-auto">
            <li>⏱️ You have 2:00 per case.</li>
            <li>📉 Efficiency drops by 2% every 20 seconds.</li>
            <li>❌ Incorrect stamps cost 5% Efficiency.</li>
          </ul>
          <button 
            onClick={handleStart}
            className="w-full py-4 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg transition-colors text-lg flex items-center justify-center gap-2"
          >
            Initiate Triage Sequence <PlayCircle size={24} />
          </button>
        </div>
      </RoomContainer>
    );
  }

  if (completed) {
    return (
      <RoomContainer title="Room 8: The Classification Protocol" subtitle="High-Velocity Schema Audit" maxWidth="max-w-3xl">
        <AIAuditor message={aiMessage} />
        <div className="bg-slate-800 p-8 rounded-xl border border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.2)] text-center animate-fade-in mt-6 w-full">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-green-400 mb-6">Queue Cleared</h3>
          <ActionButton variant="success" icon={ArrowRight} onClick={() => completeRoom(8)}>Return to Hub</ActionButton>
        </div>
      </RoomContainer>
    );
  }

  const currentCase = cases[currentIdx];

  return (
    <div className="w-full flex-1 flex flex-col p-4 sm:p-8 bg-slate-900 text-slate-100 overflow-y-auto font-mono">
      <div className="max-w-5xl w-full mx-auto">
        <div className="flex justify-between items-center bg-slate-950 p-4 rounded-t-xl border border-slate-700 border-b-0">
          <div className="flex items-center gap-3">
            <span className="text-blue-400 font-bold uppercase tracking-widest text-sm">Case {currentIdx + 1} of 3</span>
          </div>
          <div className={`flex items-center gap-2 font-black text-xl px-4 py-1 rounded bg-slate-900 border ${timeLeft < 30 ? 'text-red-500 border-red-500 animate-pulse' : 'text-amber-500 border-amber-500/50'}`}>
            <Timer size={20} /> {formatTime(timeLeft)}
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-b-xl p-6 shadow-2xl relative">
          <AIAuditor message={aiMessage} />
          <div className="bg-slate-900 border border-slate-600 rounded p-4 mb-6">
            <h3 className="text-blue-300 font-bold text-lg mb-2">Table: {currentCase.table}</h3>
            <p className="text-slate-400 text-sm mb-4"><strong>Rule:</strong> {currentCase.rule}</p>
            
            <div className="border border-slate-700 rounded overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-800">
                  <tr>
                    {currentCase.data.headers.map(h => <th key={h} className="p-2 text-slate-300 border-b border-slate-700">{h}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {currentCase.data.rows.map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => <td key={j} className="p-2 text-slate-400">{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <TaskBanner><strong>Task:</strong> Select the Violating Normal Form</TaskBanner>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['1NF', '2NF', '3NF', 'BCNF'].map(nf => (
                <button 
                  key={nf}
                  onClick={() => handleStamp(nf)}
                  disabled={successLock}
                  className={`py-6 text-2xl font-black rounded-lg border-4 transition-all duration-200 ${
                    successLock && nf === currentCase.target ? 'bg-green-600 border-green-400 text-white shadow-[0_0_20px_rgba(34,197,94,0.6)]' :
                    successLock ? 'bg-slate-800 border-slate-700 text-slate-600 cursor-not-allowed opacity-50' :
                    'bg-slate-700 border-slate-500 text-slate-300 hover:bg-slate-600 hover:border-blue-400 hover:text-white hover:-translate-y-1'
                  }`}
                >
                  [{nf}]
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// ROOM 9: THE PEER REVIEW BOARD
// ==========================================
const Room9PeerReview = ({ completeRoom, dropEfficiency }) => {
  const [scenario, setScenario] = useState(1);
  const [feedback, setFeedback] = useState({ target: '', message: null, type: 'info' });

  const [alphaStatus, setAlphaStatus] = useState('pending'); 
  const [betaStatus, setBetaStatus] = useState('pending'); 
  const [gammaStatus, setGammaStatus] = useState('pending'); 

  const [deltaStatus, setDeltaStatus] = useState('pending');
  const [epsilonStatus, setEpsilonStatus] = useState('pending');
  const [zetaStatus, setZetaStatus] = useState('pending');

  const s1Complete = alphaStatus === 'rejected' && betaStatus === 'rejected' && gammaStatus === 'approved';
  const s2Complete = deltaStatus === 'rejected' && epsilonStatus === 'rejected' && zetaStatus === 'approved';

  const handleApprove = (proposal) => {
    if (proposal === 'Alpha') {
      dropEfficiency(5);
      setFeedback({ target: proposal, type: 'error', message: <span>🤖 <strong>BZZT.</strong> Look closer. If we approve Alpha, how do we easily find everyone in a specific workshop? We'd have to parse a comma-separated list of IDs. Find the structural flaw.</span> });
    } else if (proposal === 'Beta') {
      dropEfficiency(5);
      setFeedback({ target: proposal, type: 'error', message: <span>🤖 <strong>BZZT.</strong> Look closer. If we approve Beta, what happens when Instructor 'Sarah' changes her email address? We have to manually update every single workshop she teaches. Find the flaw.</span> });
    } else if (proposal === 'Gamma') {
      setGammaStatus('approved');
      setFeedback({ target: proposal, type: 'success', message: <span>✅ <strong>Excellent.</strong> Gamma perfectly isolates entities into their own tables. Instructors manage their own data, Workshops link to Instructors, and Registrations link Employees to Workshops without any overlap anomalies.</span> });
    } else if (proposal === 'Delta') {
      dropEfficiency(5);
      setFeedback({ target: proposal, type: 'error', message: <span>🤖 <strong>BZZT.</strong> Look closer. Why are we storing the employee's name and the project's name inside the time log? Every time they log hours, we duplicate that text! Find the structural flaw.</span> });
    } else if (proposal === 'Epsilon') {
      dropEfficiency(5);
      setFeedback({ target: proposal, type: 'error', message: <span>🤖 <strong>BZZT.</strong> Look closer. The Department Location is inside the Employee table. If the IT department moves to a new building, we have to update every IT employee's row. Find the flaw.</span> });
    } else if (proposal === 'Zeta') {
      setZetaStatus('approved');
      setFeedback({ target: proposal, type: 'success', message: <span>✅ <strong>Excellent.</strong> Zeta perfectly normalizes the schema. Employees, Departments, and Projects are independent entities, and the TimeLog table cleanly links them.</span> });
    }
  };

  const handleReject = (proposal) => {
    setFeedback({ target: '', message: null });
    if (proposal === 'Alpha') setAlphaStatus('rejecting');
    else if (proposal === 'Beta') setBetaStatus('rejecting');
    else if (proposal === 'Gamma') {
      dropEfficiency(5);
      setFeedback({ target: proposal, type: 'error', message: <span>🤖 <strong>AI Auditor:</strong> Wait, why reject this? Are there any repeating groups? No. Partial dependencies? No. Transitive dependencies? No. This looks like a solid 3NF design.</span> });
    }
    else if (proposal === 'Delta') setDeltaStatus('rejecting');
    else if (proposal === 'Epsilon') setEpsilonStatus('rejecting');
    else if (proposal === 'Zeta') {
      dropEfficiency(5);
      setFeedback({ target: proposal, type: 'error', message: <span>🤖 <strong>AI Auditor:</strong> Wait, why reject this? The keys are perfectly isolated. This is a solid 3NF design.</span> });
    }
  };

  const submitReason = (proposal, isCorrect, reasonKey) => {
    if (isCorrect) {
      if (proposal === 'Alpha') {
        setAlphaStatus('rejected');
        setFeedback({ target: proposal, type: 'success', message: <span>✅ <strong>Correct!</strong> Alpha contains repeating groups (1NF violation). It's a flat-file nightmare. You are absolutely right that it would <i>also</i> have 2NF violations if flattened out, but it fails the very first 1NF rule due to lists!</span> });
      }
      if (proposal === 'Beta') {
        setBetaStatus('rejected');
        setFeedback({ target: proposal, type: 'success', message: <span>✅ <strong>Correct!</strong> Beta contains a transitive dependency (3NF violation). <code>InstructorEmail</code> depends on <code>InstructorName</code>, not the WorkshopID.</span> });
      }
      if (proposal === 'Delta') {
        setDeltaStatus('rejected');
        setFeedback({ target: proposal, type: 'success', message: <span>✅ <strong>Correct!</strong> Delta has partial dependencies (2NF violation). <code>EmpName</code> only depends on <code>EmpID</code>, and <code>ProjectName</code> only depends on <code>ProjectID</code>, but the primary key is composite!</span> });
      }
      if (proposal === 'Epsilon') {
        setEpsilonStatus('rejected');
        setFeedback({ target: proposal, type: 'success', message: <span>✅ <strong>Correct!</strong> Epsilon has a transitive dependency (3NF violation). <code>DeptLocation</code> depends on <code>DeptCode</code>, not the Employee.</span> });
      }
    } else {
      dropEfficiency(5);
      if (reasonKey === '2NF-Alpha') {
        setFeedback({ target: proposal, type: 'error', message: <span>🤖 <strong>Almost!</strong> You are correct that it would have partial dependencies, but it actually fails an even more basic rule first (1NF) because of the comma-separated lists (plural names).</span> });
      } else {
        setFeedback({ target: proposal, type: 'error', message: <span>🤖 <strong>Incorrect Reason.</strong> Review the schema again. Is {reasonKey}?</span> });
      }
    }
  };

  const renderSchema = (text) => {
    const [table, cols] = text.split('(');
    return (
      <div className="font-mono text-sm mb-2 text-slate-300 bg-slate-950 p-2 rounded border border-slate-700">
        <span className="text-blue-400 font-bold">{table}</span>({cols}
      </div>
    );
  };

  const DataPreview = ({ tables }) => (
    <div className="mt-4 space-y-2">
      <p className="text-xs text-slate-500 font-bold mb-1 uppercase tracking-wider">Data Preview:</p>
      {tables.map((t, idx) => (
        <div key={idx} className="border border-slate-700 rounded overflow-x-auto">
          <table className="w-full text-xs text-center bg-slate-800/50 text-slate-300">
            <thead className="bg-slate-800 text-slate-400 border-b border-slate-700">
              <tr>{t.headers.map(h => <th key={h} className="p-1 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {t.rows.map((row, i) => (
                <tr key={i}>{row.map((cell, j) => <td key={j} className="p-1 whitespace-nowrap">{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );

  const ActionButtons = ({ proposal }) => (
    <div className="flex gap-2 w-full mt-2">
      <button onClick={() => handleApprove(proposal)} className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded transition-colors text-sm shadow-md">Approve</button>
      <button onClick={() => handleReject(proposal)} className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded transition-colors text-sm shadow-md">Reject</button>
    </div>
  );

  const LocalFeedback = ({ proposal }) => {
    if (feedback.target !== proposal || !feedback.message) return null;
    return (
      <div className={`mt-4 p-3 rounded-lg text-sm border-l-4 shadow-md animate-fade-in flex items-start gap-3 ${
        feedback.type === 'error' ? 'bg-red-900/30 border-red-500 text-red-200' : 'bg-green-900/30 border-green-500 text-green-200'
      }`}>
        <Database className={`shrink-0 mt-0.5 w-4 h-4 ${feedback.type === 'error' ? 'text-red-400' : 'text-green-400'}`} />
        <div>{feedback.message}</div>
      </div>
    );
  };

  return (
    <RoomContainer title="Room 9: Schema Proposal Analysis" subtitle="Schema Rebuild Evaluation" maxWidth="max-w-6xl">
      {scenario === 1 && (
        <div className="animate-fade-in w-full">
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl mb-6">
            <p className="text-blue-200 mb-2"><strong>Scenario 1: Workshop Registration System.</strong> Three junior developers have submitted their proposed database schemas. Evaluate their work.</p>
            <div className="bg-slate-900 p-4 rounded border border-slate-700 text-sm text-slate-300">
              <strong>Business Rules:</strong> 
              <ol className="list-decimal pl-5 mt-1">
                <li>Employees register for workshops.</li>
                <li>A workshop has a set title and one assigned instructor.</li>
                <li>Employees can take multiple workshops; workshops host multiple employees.</li>
              </ol>
            </div>
          </div>
          
          <TaskBanner><strong>Task:</strong> Evaluate each proposal. Only one is perfectly normalized to 3NF. Approve the correct schema and reject the flawed ones with the appropriate reason.</TaskBanner>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 w-full">
            <div className={`bg-slate-800 rounded-xl border ${alphaStatus === 'rejected' ? 'border-red-500' : 'border-slate-600'} flex flex-col overflow-hidden shadow-lg relative transition-colors`}>
              {alphaStatus === 'rejected' && (
                <div className="absolute inset-0 bg-red-900/80 flex items-center justify-center z-20 backdrop-blur-sm">
                  <div className="text-4xl font-black text-red-500 border-4 border-red-500 p-4 transform -rotate-12 rounded opacity-90 tracking-widest shadow-2xl">REJECTED</div>
                </div>
              )}
              <div className="bg-slate-700 p-3 border-b border-slate-600 font-bold text-center text-slate-200">Proposal Alpha</div>
              <div className="p-6 flex-1 bg-slate-900 shadow-inner overflow-y-auto">
                {renderSchema("Registration(EmpID, EmpName, WorkshopIDs, Instructors)")}
                
                <DataPreview tables={[{
                  headers: ['EmpID', 'EmpName', 'WorkshopIDs', 'Instructors'],
                  rows: [
                    ['101', 'Alice', 'W1, W2', 'Smith, Jones'],
                    ['102', 'Bob', 'W1, W3', 'Smith, Brown']
                  ]
                }]} />
              </div>
              
              <div className="p-4 border-t border-slate-700 bg-slate-800 space-y-3">
                {alphaStatus === 'pending' && <ActionButtons proposal="Alpha" />}
                {alphaStatus === 'rejecting' && (
                  <div className="animate-fade-in space-y-2">
                    <p className="text-xs text-amber-400 font-bold mb-2">Reason for rejection?</p>
                    <button onClick={() => submitReason('Alpha', false, "missing a primary key")} className="w-full p-2 text-xs bg-slate-700 hover:bg-slate-600 text-left text-slate-200 rounded border border-slate-600">Missing Primary Key</button>
                    <button onClick={() => submitReason('Alpha', true, "")} className="w-full p-2 text-xs bg-slate-700 hover:bg-slate-600 text-left text-slate-200 rounded border border-slate-600">Contains Repeating Groups</button>
                    <button onClick={() => submitReason('Alpha', false, '2NF-Alpha')} className="w-full p-2 text-xs bg-slate-700 hover:bg-slate-600 text-left text-slate-200 rounded border border-slate-600">Contains Partial Dependency</button>
                  </div>
                )}
                <LocalFeedback proposal="Alpha" />
              </div>
            </div>

            <div className={`bg-slate-800 rounded-xl border ${betaStatus === 'rejected' ? 'border-red-500' : 'border-slate-600'} flex flex-col overflow-hidden shadow-lg relative transition-colors`}>
              {betaStatus === 'rejected' && (
                <div className="absolute inset-0 bg-red-900/80 flex items-center justify-center z-20 backdrop-blur-sm">
                  <div className="text-4xl font-black text-red-500 border-4 border-red-500 p-4 transform -rotate-12 rounded opacity-90 tracking-widest shadow-2xl">REJECTED</div>
                </div>
              )}
              <div className="bg-slate-700 p-3 border-b border-slate-600 font-bold text-center text-slate-200">Proposal Beta</div>
              <div className="p-6 flex-1 bg-slate-900 shadow-inner overflow-y-auto">
                {renderSchema("Employee(EmpID, EmpName)")}
                {renderSchema("Workshop(WorkshopID, Title, InstructorName, InstructorEmail)")}
                {renderSchema("Registration(EmpID, WorkshopID, Date)")}
                
                <DataPreview tables={[
                  { headers: ['WorkshopID', 'Title', 'InstructorName', 'InstructorEmail'], rows: [
                      ['W1', 'DB Basics', 'Smith', 's@mail.com'],
                      ['W2', 'React', 'Jones', 'j@mail.com'],
                      ['W3', 'DB Pro', 'Smith', 's@mail.com']
                  ]}
                ]} />
              </div>
              
              <div className="p-4 border-t border-slate-700 bg-slate-800 space-y-3">
                {betaStatus === 'pending' && <ActionButtons proposal="Beta" />}
                {betaStatus === 'rejecting' && (
                  <div className="animate-fade-in space-y-2">
                    <p className="text-xs text-amber-400 font-bold mb-2">Reason for rejection?</p>
                    <button onClick={() => submitReason('Beta', false, "containing repeating groups")} className="w-full p-2 text-xs bg-slate-700 hover:bg-slate-600 text-left text-slate-200 rounded border border-slate-600">Contains Repeating Groups</button>
                    <button onClick={() => submitReason('Beta', false, "missing a linking table")} className="w-full p-2 text-xs bg-slate-700 hover:bg-slate-600 text-left text-slate-200 rounded border border-slate-600">No linking table for many-to-many</button>
                    <button onClick={() => submitReason('Beta', true, "")} className="w-full p-2 text-xs bg-slate-700 hover:bg-slate-600 text-left text-slate-200 rounded border border-slate-600">Transitive Dependency</button>
                  </div>
                )}
                <LocalFeedback proposal="Beta" />
              </div>
            </div>

            <div className={`bg-slate-800 rounded-xl border ${gammaStatus === 'approved' ? 'border-green-500' : 'border-slate-600'} flex flex-col overflow-hidden shadow-lg relative transition-colors`}>
              {gammaStatus === 'approved' && (
                <div className="absolute inset-0 bg-green-900/80 flex items-center justify-center z-20 backdrop-blur-sm">
                  <div className="text-4xl font-black text-green-500 border-4 border-green-500 p-4 transform -rotate-12 rounded opacity-90 tracking-widest shadow-2xl">APPROVED</div>
                </div>
              )}
              <div className="bg-slate-700 p-3 border-b border-slate-600 font-bold text-center text-slate-200">Proposal Gamma</div>
              <div className="p-6 flex-1 bg-slate-900 shadow-inner overflow-y-auto">
                {renderSchema("Employee(EmpID, EmpName)")}
                {renderSchema("Instructor(InstructorID, Name, Email)")}
                {renderSchema("Workshop(WorkshopID, Title, InstructorID)")}
                {renderSchema("Registration(EmpID, WorkshopID, Date)")}

                <DataPreview tables={[
                  { headers: ['InstructorID', 'Name', 'Email'], rows: [
                      ['I-1', 'Smith', 's@mail.com'],
                      ['I-2', 'Jones', 'j@mail.com']
                  ]},
                  { headers: ['WorkshopID', 'Title', 'InstructorID'], rows: [
                      ['W1', 'DB Basics', 'I-1'],
                      ['W2', 'React', 'I-2'],
                      ['W3', 'DB Pro', 'I-1']
                  ]}
                ]} />
              </div>
              
              <div className="p-4 border-t border-slate-700 bg-slate-800 space-y-3">
                {gammaStatus === 'pending' && <ActionButtons proposal="Gamma" />}
                <LocalFeedback proposal="Gamma" />
              </div>
            </div>
          </div>

          {s1Complete && (
            <div className="flex flex-col items-center animate-fade-in w-full mt-8">
              <ActionButton variant="success" icon={ArrowRight} onClick={() => { setScenario(2); setFeedback({ target: '', message: null }); }}>Proceed to Scenario 2</ActionButton>
            </div>
          )}
        </div>
      )}

      {scenario === 2 && (
        <div className="animate-fade-in w-full">
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl mb-6">
            <p className="text-blue-200 mb-2"><strong>Scenario 2: Project Time-Tracking System.</strong> Evaluate these three new schemas.</p>
            <div className="bg-slate-900 p-4 rounded border border-slate-700 text-sm text-slate-300">
              <strong>Business Rules:</strong> 
              <ol className="list-decimal pl-5 mt-1">
                <li>Employees log hours worked on Projects.</li>
                <li>Each Employee belongs to one Department.</li>
                <li>Departments have a specific building location.</li>
              </ol>
            </div>
          </div>
          
          <TaskBanner><strong>Task:</strong> Evaluate each proposal. Only one is perfectly normalized. Approve the correct schema and reject the flawed ones with the appropriate reason.</TaskBanner>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 w-full">
            <div className={`bg-slate-800 rounded-xl border ${deltaStatus === 'rejected' ? 'border-red-500' : 'border-slate-600'} flex flex-col overflow-hidden shadow-lg relative transition-colors`}>
              {deltaStatus === 'rejected' && (
                <div className="absolute inset-0 bg-red-900/80 flex items-center justify-center z-20 backdrop-blur-sm">
                  <div className="text-4xl font-black text-red-500 border-4 border-red-500 p-4 transform -rotate-12 rounded opacity-90 tracking-widest shadow-2xl">REJECTED</div>
                </div>
              )}
              <div className="bg-slate-700 p-3 border-b border-slate-600 font-bold text-center text-slate-200">Proposal Delta</div>
              <div className="p-6 flex-1 bg-slate-900 shadow-inner overflow-y-auto">
                {renderSchema("TimeLog(EmpID, ProjectID, Hours, EmpName, ProjectName)")}

                <DataPreview tables={[
                  { headers: ['EmpID', 'ProjectID', 'Hours', 'EmpName', 'ProjectName'], rows: [
                      ['101', 'P1', '4', 'Alice', 'Web Redesign'],
                      ['101', 'P2', '2', 'Alice', 'Mobile App'],
                      ['102', 'P1', '5', 'Bob', 'Web Redesign']
                  ]}
                ]} />
              </div>
              
              <div className="p-4 border-t border-slate-700 bg-slate-800 space-y-3">
                {deltaStatus === 'pending' && <ActionButtons proposal="Delta" />}
                {deltaStatus === 'rejecting' && (
                  <div className="animate-fade-in space-y-2">
                    <p className="text-xs text-amber-400 font-bold mb-2">Reason for rejection?</p>
                    <button onClick={() => submitReason('Delta', false, "containing repeating groups")} className="w-full p-2 text-xs bg-slate-700 hover:bg-slate-600 text-left text-slate-200 rounded border border-slate-600">Contains Repeating Groups</button>
                    <button onClick={() => submitReason('Delta', true, "")} className="w-full p-2 text-xs bg-slate-700 hover:bg-slate-600 text-left text-slate-200 rounded border border-slate-600">Contains Partial Dependency</button>
                    <button onClick={() => submitReason('Delta', false, "containing transitive dependencies")} className="w-full p-2 text-xs bg-slate-700 hover:bg-slate-600 text-left text-slate-200 rounded border border-slate-600">Transitive Dependency</button>
                  </div>
                )}
                <LocalFeedback proposal="Delta" />
              </div>
            </div>

            <div className={`bg-slate-800 rounded-xl border ${epsilonStatus === 'rejected' ? 'border-red-500' : 'border-slate-600'} flex flex-col overflow-hidden shadow-lg relative transition-colors`}>
              {epsilonStatus === 'rejected' && (
                <div className="absolute inset-0 bg-red-900/80 flex items-center justify-center z-20 backdrop-blur-sm">
                  <div className="text-4xl font-black text-red-500 border-4 border-red-500 p-4 transform -rotate-12 rounded opacity-90 tracking-widest shadow-2xl">REJECTED</div>
                </div>
              )}
              <div className="bg-slate-700 p-3 border-b border-slate-600 font-bold text-center text-slate-200">Proposal Epsilon</div>
              <div className="p-6 flex-1 bg-slate-900 shadow-inner overflow-y-auto">
                {renderSchema("Employee(EmpID, EmpName, DeptCode, DeptLocation)")}
                {renderSchema("TimeLog(EmpID, ProjectID, Hours)")}

                <DataPreview tables={[
                  { headers: ['EmpID', 'EmpName', 'DeptCode', 'DeptLocation'], rows: [
                      ['101', 'Alice', 'IT', 'Floor 2'],
                      ['102', 'Bob', 'IT', 'Floor 2'],
                      ['103', 'Carol', 'HR', 'Floor 1']
                  ]}
                ]} />
              </div>
              
              <div className="p-4 border-t border-slate-700 bg-slate-800 space-y-3">
                {epsilonStatus === 'pending' && <ActionButtons proposal="Epsilon" />}
                {epsilonStatus === 'rejecting' && (
                  <div className="animate-fade-in space-y-2">
                    <p className="text-xs text-amber-400 font-bold mb-2">Reason for rejection?</p>
                    <button onClick={() => submitReason('Epsilon', false, "containing partial dependencies")} className="w-full p-2 text-xs bg-slate-700 hover:bg-slate-600 text-left text-slate-200 rounded border border-slate-600">Contains Partial Dependency</button>
                    <button onClick={() => submitReason('Epsilon', true, "")} className="w-full p-2 text-xs bg-slate-700 hover:bg-slate-600 text-left text-slate-200 rounded border border-slate-600">Transitive Dependency</button>
                    <button onClick={() => submitReason('Epsilon', false, "missing a linking table")} className="w-full p-2 text-xs bg-slate-700 hover:bg-slate-600 text-left text-slate-200 rounded border border-slate-600">Missing Linking Table</button>
                  </div>
                )}
                <LocalFeedback proposal="Epsilon" />
              </div>
            </div>

            <div className={`bg-slate-800 rounded-xl border ${zetaStatus === 'approved' ? 'border-green-500' : 'border-slate-600'} flex flex-col overflow-hidden shadow-lg relative transition-colors`}>
              {zetaStatus === 'approved' && (
                <div className="absolute inset-0 bg-green-900/80 flex items-center justify-center z-20 backdrop-blur-sm">
                  <div className="text-4xl font-black text-green-500 border-4 border-green-500 p-4 transform -rotate-12 rounded opacity-90 tracking-widest shadow-2xl">APPROVED</div>
                </div>
              )}
              <div className="bg-slate-700 p-3 border-b border-slate-600 font-bold text-center text-slate-200">Proposal Zeta</div>
              <div className="p-6 flex-1 bg-slate-900 shadow-inner overflow-y-auto">
                {renderSchema("Employee(EmpID, EmpName, DeptCode)")}
                {renderSchema("Department(DeptCode, DeptLocation)")}
                {renderSchema("Project(ProjectID, ProjectName)")}
                {renderSchema("TimeLog(EmpID, ProjectID, Hours)")}

                <DataPreview tables={[
                  { headers: ['DeptCode', 'DeptLocation'], rows: [
                      ['IT', 'Floor 2'],
                      ['HR', 'Floor 1']
                  ]},
                  { headers: ['EmpID', 'EmpName', 'DeptCode'], rows: [
                      ['101', 'Alice', 'IT'],
                      ['102', 'Bob', 'IT']
                  ]}
                ]} />
              </div>
              
              <div className="p-4 border-t border-slate-700 bg-slate-800 space-y-3">
                {zetaStatus === 'pending' && <ActionButtons proposal="Zeta" />}
                <LocalFeedback proposal="Zeta" />
              </div>
            </div>
          </div>

          {s2Complete && (
            <div className="flex flex-col items-center animate-fade-in w-full mt-8">
              <ActionButton variant="success" icon={CheckCircle} onClick={() => completeRoom(9)}>Complete Final Review & Return</ActionButton>
            </div>
          )}
        </div>
      )}

    </RoomContainer>
  );
};

// ==========================================
// ROOM 10: THE FINAL AUDIT
// ==========================================
const Room10FinalAudit = ({ completeRoom, dropEfficiency, efficiency }) => {
  const [flawsFound, setFlawsFound] = useState({ certName: false, deptHeadPhone: false });
  const [deployPhase, setDeployPhase] = useState('audit'); 
  const [showModal, setShowModal] = useState(false);
  const [aiMessage, setAiMessage] = useState(<span>Auditor, you’ve reached the final stage. The engineering team has submitted the final ERD for a massive enterprise Employee Certification System. They believe it is ready for deployment. Your job is to conduct the final audit, identify any remaining structural flaws, and sign off on the database.</span>);

  const handleAttributeClick = (attrId) => {
    if (deployPhase !== 'audit') return;

    if (attrId === 'roster_certName') {
      if (!flawsFound.certName) {
        setFlawsFound(prev => ({ ...prev, certName: true }));
        setAiMessage(<span>✅ <strong>Correct!</strong> <code>CertName</code> is a partial dependency—it only relies on CertID, not the whole composite key [EmpID + CertID] of the Roster table. Good eye.</span>);
      } else {
        setAiMessage(<span>🤖 You already caught that one! Look for the other error.</span>);
      }
    } else if (attrId === 'dept_headPhone') {
      if (!flawsFound.deptHeadPhone) {
        setFlawsFound(prev => ({ ...prev, deptHeadPhone: true }));
        setAiMessage(<span>✅ <strong>Correct!</strong> <code>DeptHeadPhone</code> is a transitive dependency. It relies on the Department Head, not the Department itself.</span>);
      } else {
        setAiMessage(<span>🤖 You already caught that one! Look for the other error.</span>);
      }
    } else if (attrId === 'roster_dateEarned') {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>Are you sure?</strong> <code>DateEarned</code> relies on BOTH the specific employee and the specific certification. It is fully functionally dependent on the primary key. Look elsewhere.</span>);
    } else {
      dropEfficiency(5);
      setAiMessage(<span>🤖 <strong>Are you sure?</strong> That attribute is functionally dependent on its primary key. Check your normalization rules again.</span>);
    }
  };

  const triggerDeployment = () => {
    setDeployPhase('animating');
    setAiMessage(<span>🚀 <strong>Deploying Schema...</strong> Applying BCNF Normalization patches...</span>);
    setTimeout(() => {
      setDeployPhase('done');
    }, 2500); 
  };

  if (deployPhase === 'done') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-900 text-center animate-fade-in w-full h-full relative">
        <div className="text-6xl mb-6 animate-bounce">🏆</div>
        <h1 className="text-4xl md:text-5xl font-black text-white mb-2 tracking-wide">CERTIFIED DATA AUDITOR</h1>
        <p className="text-xl md:text-2xl text-blue-400 mb-8 font-bold">Master of Normalization</p>
        
        <div className="bg-slate-800 p-8 rounded-xl border border-blue-500/50 shadow-[0_0_30px_rgba(56,189,248,0.2)] mb-8 max-w-lg w-full">
          <p className="text-slate-300 text-lg mb-4">Final Efficiency Score:</p>
          <p className={`font-black text-6xl ${efficiency >= 80 ? 'text-green-400' : 'text-amber-400'}`}>{efficiency}%</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <button 
            onClick={() => setShowModal(true)} 
            className="px-10 py-5 bg-green-600 hover:bg-green-500 text-white font-black text-xl rounded-lg shadow-[0_0_20px_rgba(34,197,94,0.4)] transition-all hover:scale-105"
          >
            GET CODE
          </button>
          <button 
            onClick={() => completeRoom(10)} 
            className="px-10 py-5 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xl rounded-lg shadow-lg transition-all"
          >
            Return to Hub
          </button>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-slate-800 border border-slate-600 rounded-xl max-w-md w-full p-8 shadow-2xl relative text-left">
              <h2 className="text-2xl font-bold text-green-400 mb-4 flex items-center gap-2">
                <CheckCircle /> Activity Complete!
              </h2>
              <div className="space-y-4 text-slate-200 leading-relaxed mb-8">
                <p>Thank you for completing this activity! I hope it helped you better understand normalization!</p>
                <p>Below is the code you need for the form. Once you put in the code, you will receive a confirmation and summary email.</p>
                <div className="bg-slate-900 p-4 rounded text-center border border-slate-700">
                  <span className="text-slate-400 text-sm block mb-1">YOUR CODE</span>
                  <span className="text-3xl font-mono font-bold text-amber-400 tracking-widest">123NF</span>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg transition-colors">Close</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const isAnimating = deployPhase === 'animating';

  return (
    <RoomContainer title="Room 10: The Final Audit" subtitle="Enterprise Schema Sign-off" maxWidth="max-w-6xl">
      <AIAuditor message={aiMessage} />
      
      <div className="bg-slate-800 p-6 sm:p-8 rounded-xl border border-slate-700 shadow-2xl relative w-full">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Enterprise ERD Canvas</h2>
          {deployPhase === 'audit' && (
            <div className="flex items-center gap-2 bg-red-900/30 text-red-300 px-3 py-1 rounded border border-red-500/50 text-sm font-bold">
              <span>🖊️ Red Pen Active</span>
            </div>
          )}
        </div>
        
        <div className="bg-slate-900 p-4 rounded mb-6 border border-slate-700 text-sm text-slate-300">
          <strong>Business Rules:</strong> 
          <ul className="list-disc pl-5 mt-1 space-y-1">
            <li>Employees belong to one department.</li>
            <li>Employees can earn multiple certifications over time.</li>
            <li>Certifications have a standardized renewal period (e.g., valid for 2 years).</li>
          </ul>
        </div>

        {deployPhase === 'audit' && <TaskBanner><strong>Task:</strong> Review the ERD carefully. Click on any attribute that violates Normalization rules to mark it with your red pen. There are exactly two critical errors hidden in this schema.</TaskBanner>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative">
          
          <div className="border border-slate-600 rounded bg-slate-900 overflow-hidden shadow-lg flex flex-col h-full">
            <h3 className="font-bold text-slate-100 bg-slate-700 p-2 border-b border-slate-600 text-center tracking-wide">Employee</h3>
            <div className="p-2 space-y-1 text-sm font-mono flex-1">
              <button onClick={() => handleAttributeClick('emp_id')} className="w-full text-left p-1.5 hover:bg-slate-800 rounded text-amber-300 font-bold transition-colors">[EmpID 🔑]</button>
              <button onClick={() => handleAttributeClick('emp_fn')} className="w-full text-left p-1.5 hover:bg-slate-800 rounded text-slate-300 transition-colors">[FirstName]</button>
              <button onClick={() => handleAttributeClick('emp_ln')} className="w-full text-left p-1.5 hover:bg-slate-800 rounded text-slate-300 transition-colors">[LastName]</button>
              <button onClick={() => handleAttributeClick('emp_dept')} className="w-full text-left p-1.5 hover:bg-slate-800 rounded text-blue-300 transition-colors">[DeptID 🔗]</button>
            </div>
          </div>

          <div className={`border border-slate-600 rounded bg-slate-900 overflow-hidden shadow-lg flex flex-col h-full transition-all duration-1000 ${isAnimating ? 'border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)]' : ''}`}>
            <h3 className="font-bold text-slate-100 bg-slate-700 p-2 border-b border-slate-600 text-center tracking-wide">Department</h3>
            <div className="p-2 space-y-1 text-sm font-mono flex-1 relative">
              <button onClick={() => handleAttributeClick('dept_id')} className="w-full text-left p-1.5 hover:bg-slate-800 rounded text-amber-300 font-bold transition-colors">[DeptID 🔑]</button>
              <button onClick={() => handleAttributeClick('dept_name')} className="w-full text-left p-1.5 hover:bg-slate-800 rounded text-slate-300 transition-colors">[DeptName]</button>
              
              <div className={`transition-all duration-1000 ${isAnimating ? 'opacity-0 translate-x-4 absolute pointer-events-none' : 'opacity-100'}`}>
                <button onClick={() => handleAttributeClick('dept_headName')} className="w-full text-left p-1.5 hover:bg-slate-800 rounded text-slate-300 transition-colors">[DeptHeadName]</button>
                <button onClick={() => handleAttributeClick('dept_headPhone')} className={`w-full text-left p-1.5 rounded transition-colors ${flawsFound.deptHeadPhone && !isAnimating ? 'bg-red-900/50 text-red-400 line-through border border-red-500/50' : 'hover:bg-slate-800 text-slate-300'}`}>
                  [DeptHeadPhone] {flawsFound.deptHeadPhone && !isAnimating && '❌ (3NF)'}
                </button>
              </div>

              <div className={`transition-all duration-1000 ${isAnimating ? 'opacity-100 translate-y-0' : 'opacity-0 absolute -translate-y-4 pointer-events-none'}`}>
                 <div className="p-1.5 text-blue-300 font-bold bg-green-900/20 rounded border border-green-500/30">[ManagerID 🔗] <span className="text-green-400 text-xs ml-2">NEW</span></div>
              </div>
            </div>
          </div>

          <div className="border border-slate-600 rounded bg-slate-900 overflow-hidden shadow-lg flex flex-col h-full">
            <h3 className="font-bold text-slate-100 bg-slate-700 p-2 border-b border-slate-600 text-center tracking-wide">Certification</h3>
            <div className="p-2 space-y-1 text-sm font-mono flex-1">
              <button onClick={() => handleAttributeClick('cert_id')} className="w-full text-left p-1.5 hover:bg-slate-800 rounded text-amber-300 font-bold transition-colors">[CertID 🔑]</button>
              <button onClick={() => handleAttributeClick('cert_name')} className="w-full text-left p-1.5 hover:bg-slate-800 rounded text-slate-300 transition-colors">[CertName]</button>
              <button onClick={() => handleAttributeClick('cert_renewal')} className="w-full text-left p-1.5 hover:bg-slate-800 rounded text-slate-300 transition-colors">[RenewalMonths]</button>
            </div>
          </div>

          <div className={`border border-slate-600 rounded bg-slate-900 overflow-hidden shadow-lg flex flex-col h-full transition-all duration-1000 ${isAnimating ? 'border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)]' : ''}`}>
            <h3 className="font-bold text-slate-100 bg-slate-700 p-2 border-b border-slate-600 text-center tracking-wide">Emp_Cert_Roster</h3>
            <div className="p-2 space-y-1 text-sm font-mono flex-1 relative">
              <button onClick={() => handleAttributeClick('roster_empId')} className="w-full text-left p-1.5 hover:bg-slate-800 rounded text-blue-300 font-bold transition-colors">[EmpID 🔑🔗]</button>
              <button onClick={() => handleAttributeClick('roster_certId')} className="w-full text-left p-1.5 hover:bg-slate-800 rounded text-blue-300 font-bold transition-colors">[CertID 🔑🔗]</button>
              <button onClick={() => handleAttributeClick('roster_dateEarned')} className="w-full text-left p-1.5 hover:bg-slate-800 rounded text-slate-300 transition-colors">[DateEarned]</button>
              
              <div className={`transition-all duration-1000 ${isAnimating ? 'opacity-0 translate-x-4 absolute pointer-events-none' : 'opacity-100'}`}>
                <button onClick={() => handleAttributeClick('roster_certName')} className={`w-full text-left p-1.5 rounded transition-colors ${flawsFound.certName && !isAnimating ? 'bg-red-900/50 text-red-400 line-through border border-red-500/50' : 'hover:bg-slate-800 text-slate-300'}`}>
                  [CertName] {flawsFound.certName && !isAnimating && '❌ (2NF)'}
                </button>
              </div>
            </div>
          </div>

          {isAnimating && (
            <div className="border border-green-500 rounded bg-slate-900 overflow-hidden shadow-[0_0_15px_rgba(34,197,94,0.3)] flex flex-col h-full animate-fade-in relative">
              <div className="absolute top-0 right-0 bg-green-500 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded-bl">NEW</div>
              <h3 className="font-bold text-slate-100 bg-slate-700 p-2 border-b border-slate-600 text-center tracking-wide">Manager</h3>
              <div className="p-2 space-y-1 text-sm font-mono flex-1">
                <div className="p-1.5 text-amber-300 font-bold">[ManagerID 🔑]</div>
                <div className="p-1.5 text-slate-300">[ManagerName]</div>
                <div className="p-1.5 text-slate-300">[Phone]</div>
              </div>
            </div>
          )}

        </div>

        {flawsFound.certName && flawsFound.deptHeadPhone && deployPhase === 'audit' && (
          <div className="mt-8 flex justify-center animate-bounce">
            <button 
              onClick={triggerDeployment} 
              className="px-8 py-4 bg-green-600 hover:bg-green-500 text-white text-lg font-bold rounded-xl shadow-[0_0_20px_rgba(34,197,94,0.4)] flex items-center gap-3 transition-colors"
            >
              Fix Schema & Deploy <CheckCircle size={24} />
            </button>
          </div>
        )}
      </div>
    </RoomContainer>
  );
};

// ==========================================
// MAIN APP COMPONENT
// ==========================================
export default function App() {
  const [currentScreen, setCurrentScreen] = useState('login'); 
  const [nickname, setNickname] = useState('');
  const [title, setTitle] = useState('Junior Auditor');
  const [efficiency, setEfficiency] = useState(100);
  const [tokens, setTokens] = useState(0);
  const [unlockedRooms, setUnlockedRooms] = useState([1]);
  const [completedRooms, setCompletedRooms] = useState([]);
  const [showHandbook, setShowHandbook] = useState(false);
  const [activeRoom, setActiveRoom] = useState(null);
  const [sideQuestState, setSideQuestState] = useState(null);

  useEffect(() => {
    if (currentScreen === 'room' && activeRoom && efficiency < activeRoom.req) {
      setCurrentScreen('gate');
    }
  }, [efficiency, activeRoom, currentScreen]);

  const handleLogin = (e) => {
    e.preventDefault();
    const name = e.target.nickname.value.trim();
    if (name) {
      setNickname(name);
      setCurrentScreen('hub');
      setShowHandbook(true);
    }
  };

  const resetGame = () => {
    setEfficiency(100);
    setTokens(0);
    setUnlockedRooms([1]);
    setCompletedRooms([]);
    setActiveRoom(null);
    setCurrentScreen('hub');
    setSideQuestState(null);
  };

  const handleRoomClick = (room) => {
    if (completedRooms.includes(room.id)) {
      setActiveRoom(room);
      setCurrentScreen('room');
      return;
    }

    if (!unlockedRooms.includes(room.id)) return;

    setActiveRoom(room);
    if (efficiency < room.req) {
      setCurrentScreen('gate');
    } else {
      setCurrentScreen('room');
    }
  };

  const completeRoom = (roomId) => {
    if (!completedRooms.includes(roomId)) {
      setCompletedRooms([...completedRooms, roomId]);
      if (roomId < 10) {
        setUnlockedRooms(prev => {
            if(!prev.includes(roomId + 1)) return [...prev, roomId + 1];
            return prev;
        });
      }
      if (roomId === 3) {
         setTokens(prev => prev + 1);
      }
    }
    setCurrentScreen('hub');
  };

  const dropEfficiency = (amount = 5) => {
     setEfficiency(prev => Math.max(0, prev - amount));
  };

  const addEfficiency = (amount = 2) => {
     setEfficiency(prev => Math.min(100, prev + amount));
  };

  const initiateSideQuest = () => {
    let bankToUse = ROOM_4_BANK;
    if (activeRoom?.id === 5) bankToUse = ROOM_5_BANK;
    else if (activeRoom?.id === 6) bankToUse = ROOM_6_BANK; 
    else if (activeRoom?.id === 7) bankToUse = ROOM_7_BANK; 
    else if (activeRoom?.id >= 8) bankToUse = [...ROOM_4_BANK, ...ROOM_5_BANK, ...ROOM_6_BANK, ...ROOM_7_BANK];
    
    setSideQuestState({
      questions: getSideQuestBank(bankToUse),
      qIndex: 0,
      mistakes: 0,
      answered: false,
      selectedOpt: null
    });
    setCurrentScreen('sidequest');
  };

  const renderSideQuest = () => {
    if (!sideQuestState) return null;
    const { questions, qIndex, mistakes, answered, selectedOpt } = sideQuestState;
    
    if (mistakes >= 3) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-900 text-center animate-fade-in w-full h-full">
           <AlertTriangle className="w-24 h-24 text-red-500 mb-6" />
           <h2 className="text-3xl font-bold text-red-400 mb-4">Simulation Terminated</h2>
           <p className="text-xl text-slate-300 mb-6 max-w-2xl">You missed 3 questions. Your diagnostic efficiency is critically compromised and the system must reset.</p>
           <div className="bg-slate-800 border border-blue-500 p-6 rounded-lg mb-8 max-w-2xl">
              <p className="text-blue-200"><strong>Recommendation:</strong> We strongly advise completing the <em>Mini Cohort Video on Normalization</em> before attempting the simulation again.</p>
           </div>
           <ActionButton variant="primary" icon={PlayCircle} onClick={resetGame}>Restart Entire Simulation</ActionButton>
        </div>
      );
    }

    if (qIndex >= 5) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-900 text-center animate-fade-in w-full h-full">
           <CheckCircle className="w-24 h-24 text-green-500 mb-6" />
           <h2 className="text-3xl font-bold text-green-400 mb-4">Side Quest Complete</h2>
           <p className="text-xl text-slate-300 mb-8 max-w-2xl">Excellent work. You have proven your knowledge and recovered a Patch Token.</p>
           <span className="inline-block bg-blue-900/50 text-blue-300 px-6 py-3 rounded-full font-bold uppercase tracking-widest border border-blue-500/50 mb-8 shadow-lg">
              +1 Patch Token Earned
           </span>
           <ActionButton variant="success" icon={ArrowRight} onClick={() => {
              setTokens(t => t + 1);
              setCurrentScreen('gate');
           }}>Return to Airlock</ActionButton>
        </div>
      );
    }

    const currentQ = questions[qIndex];

    const handleOptionClick = (opt) => {
      if (answered) return;
      const newMistakes = opt.isCorrect ? mistakes : mistakes + 1;
      setSideQuestState(prev => ({ ...prev, answered: true, selectedOpt: opt, mistakes: newMistakes }));
    };

    const handleNext = () => {
      setSideQuestState(prev => ({ ...prev, qIndex: prev.qIndex + 1, answered: false, selectedOpt: null }));
    };

    return (
      <RoomContainer title="Diagnostic Side Quest" subtitle="Recover efficiency by completing this assessment." maxWidth="max-w-3xl">
        <div className="flex justify-between items-center mb-4 px-4 w-full">
           <span className="text-blue-400 font-bold tracking-widest uppercase text-sm">Question {qIndex + 1} of 5</span>
           <span className="text-red-400 font-bold tracking-widest uppercase text-sm flex items-center gap-2"><AlertTriangle size={16}/> Strikes: {mistakes}/3</span>
        </div>

        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl mb-6 w-full">
           <p className="text-xl text-slate-200 mb-6">{currentQ.q}</p>
           <div className="flex flex-col gap-3">
             {currentQ.options.map((opt, i) => {
                let btnClass = "bg-slate-700 hover:bg-slate-600 border-slate-600 text-slate-200";
                if (answered) {
                   if (opt.isCorrect) btnClass = "bg-green-900/50 border-green-500 text-green-200 shadow-[0_0_15px_rgba(34,197,94,0.3)]";
                   else if (selectedOpt === opt) btnClass = "bg-red-900/50 border-red-500 text-red-200";
                   else btnClass = "bg-slate-800 border-slate-700 text-slate-500 opacity-50";
                }

                return (
                  <button 
                    key={i} 
                    onClick={() => handleOptionClick(opt)}
                    disabled={answered}
                    className={`p-4 rounded-lg text-left transition-all border-2 ${btnClass}`}
                  >
                    {opt.text}
                  </button>
                );
             })}
           </div>
        </div>

        {answered && (
           <div className="animate-fade-in bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl mt-6 relative z-10 w-full">
              <div className={`flex items-start gap-3 p-4 rounded-lg mb-6 border ${selectedOpt.isCorrect ? 'bg-green-900/30 border-green-500 text-green-200' : 'bg-red-900/30 border-red-500 text-red-200'}`}>
                 {selectedOpt.isCorrect ? <CheckCircle className="shrink-0 mt-1"/> : <AlertTriangle className="shrink-0 mt-1"/>}
                 <div>
                   <p className="font-bold mb-1">{selectedOpt.isCorrect ? 'Correct' : 'Incorrect'}</p>
                   <p>{selectedOpt.exp}</p>
                 </div>
              </div>
              <ActionButton variant="primary" icon={ArrowRight} onClick={handleNext}>
                 {mistakes >= 3 ? "View Results" : "Next Question"}
              </ActionButton>
           </div>
        )}
      </RoomContainer>
    );
  };

  const renderGate = () => (
    <RoomContainer title="Airlock Engaged" subtitle={`Room ${activeRoom?.id} Requirements Not Met`} maxWidth="max-w-2xl">
      <div className="bg-slate-800 p-8 rounded-xl border border-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.2)] text-center animate-fade-in mt-4">
        <Lock className="w-20 h-20 text-red-500 mx-auto mb-6" />
        <h3 className="text-2xl font-bold text-red-400 mb-4">ACCESS DENIED</h3>
        <p className="text-lg text-slate-300 mb-6">This diagnostic lab requires a minimum of <strong className="text-white">{activeRoom?.req}% Efficiency</strong>. Your current efficiency is <strong className="text-red-400">{efficiency}%</strong>.</p>
        
        <div className="flex flex-col gap-4 mt-8">
          <button 
            onClick={() => {
              if (tokens > 0) {
                setTokens(t => t - 1);
                setEfficiency(e => Math.min(100, e + 10));
              }
            }}
            disabled={tokens === 0}
            className={`px-6 py-4 font-bold rounded-lg transition-colors flex items-center justify-center gap-2 ${
              tokens > 0 ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]' : 'bg-slate-700 text-slate-500 cursor-not-allowed opacity-70'
            }`}
          >
            Use Patch Token (+10% Eff) <span className="bg-slate-900 px-2 py-0.5 rounded text-xs ml-2">Tokens: {tokens}</span>
          </button>
          
          <button 
            onClick={initiateSideQuest}
            className="px-6 py-4 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg transition-colors shadow-[0_0_15px_rgba(217,119,6,0.4)]"
          >
            Start Diagnostic Side Quest (Earn 1 Token)
          </button>

          <button 
            onClick={() => setCurrentScreen('hub')}
            className="px-6 py-4 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg transition-colors mt-4"
          >
            Return to Hub
          </button>
        </div>
      </div>
    </RoomContainer>
  );

  const renderLogin = () => (
    <div className="flex flex-col items-center justify-center h-full bg-slate-900 text-slate-100">
      <div className="bg-slate-800 p-8 rounded-xl shadow-2xl border border-slate-700 w-full max-w-md text-center">
        <ShieldAlert className="w-16 h-16 text-blue-400 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-blue-400 mb-2">Data Diagnostics Agency</h1>
        <p className="text-slate-400 mb-8">Authorized personnel only. Initialize session.</p>
        
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <input 
            type="text" 
            name="nickname"
            placeholder="Enter your Auditor Nickname" 
            required
            className="px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-colors text-center"
          />
          <button 
            type="submit"
            className="px-4 py-3 bg-blue-500 hover:bg-blue-400 text-slate-900 font-bold rounded-lg transition-colors"
          >
            Start Audit
          </button>
        </form>
      </div>
    </div>
  );

  const renderNavBar = () => (
    <div className="flex flex-wrap justify-between items-center bg-slate-800 p-4 border-b border-slate-700 shadow-md z-10 sticky top-0">
      <div className="flex flex-col cursor-pointer" onClick={() => setCurrentScreen('hub')}>
        <span className="text-xl font-bold text-blue-400 hover:text-blue-300 transition-colors">{nickname}</span>
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{title}</span>
      </div>
      
      <div className="flex gap-6 items-center my-2 sm:my-0">
        <div className="flex flex-col items-center bg-slate-900 px-4 py-1 rounded-lg border border-slate-700">
          <span className="text-xs text-slate-400 uppercase">Efficiency</span>
          <span className={`text-lg font-bold transition-colors duration-500 ${efficiency >= 80 ? 'text-green-400' : 'text-amber-400'}`}>
            {efficiency}%
          </span>
        </div>
        <div className="flex flex-col items-center bg-slate-900 px-4 py-1 rounded-lg border border-slate-700 relative">
          <span className="text-xs text-slate-400 uppercase">Tokens</span>
          <span className="text-lg font-bold text-blue-300">{tokens}</span>
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setShowHandbook(true)} className="p-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg flex items-center gap-2 transition-colors text-sm" title="Handbook">
          <Book size={16} /> <span className="hidden sm:inline">Rules</span>
        </button>
        <a href={`mailto:lythiaamoakon@wgu.edu?subject=Normalization App Issue - ${nickname}`} className="p-2 bg-red-900 hover:bg-red-800 text-white rounded-lg flex items-center gap-2 transition-colors text-sm" title="Help/Email">
          <LifeBuoy size={16} /> <span className="hidden sm:inline">Help</span>
        </a>
      </div>
    </div>
  );

  const renderHub = () => (
    <div className="flex-1 p-8 overflow-y-auto bg-slate-900 text-slate-100 flex flex-col items-center">
      <div className="w-full max-w-5xl">
        <h2 className="text-3xl font-bold text-slate-300 mb-8 text-center sm:text-left">Agency Floorplan</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {ROOM_DATA.map(room => {
            const isCompleted = completedRooms.includes(room.id);
            const isUnlocked = unlockedRooms.includes(room.id);
            const isNext = !isCompleted && isUnlocked;
            
            let bgClass = "bg-slate-800 border-slate-700 opacity-60";
            let hoverClass = "";
            let icon = <Lock className="text-slate-500 mb-2" size={32} />;
            let statusText = room.req > 0 ? `Requires ${room.req}% Eff` : "Locked";
            let statusColor = "text-slate-500";

            if (isCompleted) {
              bgClass = "bg-slate-800 border-green-500/50";
              hoverClass = "hover:bg-slate-700 hover:-translate-y-1 cursor-pointer";
              icon = <CheckCircle className="text-green-400 mb-2" size={32} />;
              statusText = "Optimized";
              statusColor = "text-green-400";
            } else if (isNext) {
              bgClass = "bg-slate-800 border-blue-400 shadow-[0_0_15px_rgba(56,189,248,0.2)]";
              hoverClass = "hover:-translate-y-1 hover:shadow-[0_0_25px_rgba(56,189,248,0.4)] cursor-pointer";
              icon = <PlayCircle className="text-blue-400 mb-2" size={32} />;
              statusText = "Ready for Audit";
              statusColor = "text-blue-400";
            }

            return (
              <div 
                key={room.id}
                onClick={() => handleRoomClick(room)}
                className={`relative flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all duration-300 ${bgClass} ${hoverClass}`}
              >
                {icon}
                <h3 className="font-bold text-lg text-center mb-1 leading-tight">{room.id}. {room.name}</h3>
                <p className="text-xs text-slate-400 text-center mb-4">{room.desc}</p>
                <div className={`absolute bottom-3 text-xs font-bold uppercase tracking-wider ${statusColor}`}>
                  {statusText}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderHandbook = () => (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 border border-blue-500 rounded-xl max-w-lg w-full p-8 shadow-2xl relative">
        <h2 className="text-2xl font-bold text-blue-400 mb-4 flex items-center gap-2">
          <Book /> Agency Protocol Handbook
        </h2>
        <div className="space-y-4 text-slate-300 leading-relaxed text-sm">
          <p>Welcome to the Data Diagnostics Agency. Your objective is to audit unnormalized databases across 10 progressive rooms.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong className="text-white">Efficiency Rating:</strong> You start at 100%. Incorrect diagnostic clicks will cost you <strong className="text-red-400">5% Efficiency</strong>.</li>
            <li><strong className="text-white">Patch Tokens:</strong> Earn tokens by completing the training rooms (1-3) and side-quests.</li>
            <li><strong className="text-white">Room Gates:</strong> Advanced rooms require a high Efficiency Rating to enter. If your rating drops too low, spend a Patch Token to restore 10% Efficiency and force the door open.</li>
          </ul>
          
          <div className="mt-4 pt-4 border-t border-slate-600">
             <h3 className="text-blue-300 font-bold mb-2">Normalization Cheat Sheet:</h3>
             <p className="mb-1"><span className="text-white font-bold">1NF:</span> Atomic values. No repeating groups (lists).</p>
             <p className="mb-1"><span className="text-white font-bold">2NF:</span> No non-key attribute can depend on only part of a composite key.</p>
             <p className="mb-1"><span className="text-white font-bold">3NF:</span> No non-key attribute can depend on another non-key attribute.</p>
             <p><span className="text-white font-bold">BCNF:</span> Every determinant must be a candidate key.</p>
          </div>
        </div>
        <button 
          onClick={() => setShowHandbook(false)}
          className="mt-8 w-full py-3 bg-blue-500 hover:bg-blue-400 text-slate-900 font-bold rounded-lg transition-colors"
        >
          Acknowledge & Close
        </button>
      </div>
    </div>
  );

  const renderRoomPlaceholder = () => (
    <div className="flex-1 flex flex-col items-center justify-center bg-slate-900 p-8 text-center h-full">
      <Wrench className="w-24 h-24 text-slate-500 mb-6" />
      <h2 className="text-3xl font-bold text-blue-400 mb-4">{activeRoom?.name}</h2>
      <p className="text-xl text-slate-400 mb-8">This simulation chamber is currently under construction.</p>
      <div className="flex gap-4">
        <button 
          onClick={() => completeRoom(activeRoom.id)}
          className="px-6 py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg transition-colors"
        >
          Simulate Room Success
        </button>
        <button 
          onClick={() => setCurrentScreen('hub')}
          className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg transition-colors"
        >
          Return to Hub
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-screen w-full bg-slate-900 font-sans selection:bg-blue-500/30 overflow-hidden">
      {currentScreen !== 'login' && renderNavBar()}
      
      {currentScreen === 'login' && renderLogin()}
      {currentScreen === 'hub' && renderHub()}
      {currentScreen === 'gate' && renderGate()}
      {currentScreen === 'sidequest' && renderSideQuest()}
      
      {currentScreen === 'room' && activeRoom?.id === 1 && typeof Room1FrictionLab !== 'undefined' && <Room1FrictionLab completeRoom={completeRoom} />}
      {currentScreen === 'room' && activeRoom?.id === 2 && typeof Room2VocabularyVault !== 'undefined' && <Room2VocabularyVault completeRoom={completeRoom} dropEfficiency={dropEfficiency} addEfficiency={addEfficiency} />}
      {currentScreen === 'room' && activeRoom?.id === 3 && typeof Room3Staircase !== 'undefined' && <Room3Staircase completeRoom={completeRoom} dropEfficiency={dropEfficiency} />}
      {currentScreen === 'room' && activeRoom?.id === 4 && typeof Room4MultivaluedMadness !== 'undefined' && <Room4MultivaluedMadness completeRoom={completeRoom} dropEfficiency={dropEfficiency} />}
      {currentScreen === 'room' && activeRoom?.id === 5 && typeof Room5PartTimeDependency !== 'undefined' && <Room5PartTimeDependency completeRoom={completeRoom} dropEfficiency={dropEfficiency} />}
      {currentScreen === 'room' && activeRoom?.id === 6 && typeof Room6TransitiveTrek !== 'undefined' && <Room6TransitiveTrek completeRoom={completeRoom} dropEfficiency={dropEfficiency} />}
      {currentScreen === 'room' && activeRoom?.id === 7 && typeof Room7BCNFSneakAttack !== 'undefined' && <Room7BCNFSneakAttack completeRoom={completeRoom} dropEfficiency={dropEfficiency} />}
      {currentScreen === 'room' && activeRoom?.id === 8 && typeof Room8TriageCenter !== 'undefined' && <Room8TriageCenter completeRoom={completeRoom} dropEfficiency={dropEfficiency} />}
      {currentScreen === 'room' && activeRoom?.id === 9 && typeof Room9PeerReview !== 'undefined' && <Room9PeerReview completeRoom={completeRoom} dropEfficiency={dropEfficiency} />}
      {currentScreen === 'room' && activeRoom?.id === 10 && typeof Room10FinalAudit !== 'undefined' && <Room10FinalAudit completeRoom={completeRoom} dropEfficiency={dropEfficiency} efficiency={efficiency} />}
      {currentScreen === 'room' && activeRoom?.id > 10 && renderRoomPlaceholder()}
      
      {showHandbook && renderHandbook()}
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.6s ease-out forwards; }
      `}} />
    </div>
  );
}