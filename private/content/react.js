// React: lessons, challenges and quizzes.
// Tests run in a real page with React 18. Helpers: render(<X />), $(css), $$(css), text(), btn("label"),
// await click(el), await type(input, "text"), await tick(ms), mockFetch(data, { delay, status }), fetchCalls.
window.SUBJECTS = window.SUBJECTS || [];
window.SUBJECTS.push({
  id: "react",
  name: "React",
  short: "React",
  color: "#22c3e6",
  ink: "#17171f",
  runner: "react",
  blurb: "Build the screen: components, props, state, lists, forms, and calling your own API.",
  chapters: [
    // ------------------------------------------------------------ 1
    {
      id: "react-1",
      title: "Components and JSX",
      lesson: [
        ["A component is a function", "A React component is a function whose name starts with a <b>capital letter</b> and returns <b>JSX</b>, HTML-like code inside JavaScript.",
`function Welcome() {
  return <h1>Hello!</h1>;
}`],
        ["JSX rules", "Return <b>one</b> parent element (wrap with a <code>&lt;div&gt;</code> or <code>&lt;&gt;...&lt;/&gt;</code>). Use <code>className</code> instead of <code>class</code>. Close every tag, even <code>&lt;img /&gt;</code>.",
`function Card() {
  return (
    <div className="card">
      <h2>Ravi</h2>
      <img src="ravi.png" alt="Ravi" />
    </div>
  );
}`],
        ["JavaScript inside JSX", "Curly braces <code>{ }</code> put any JavaScript value into JSX.",
`function Profile() {
  const name = "Priya";
  const marks = 91;
  return <p>{name} scored {marks + 4} after bonus</p>;
}`],
        ["Using components", "Use a component like an HTML tag. Big apps are just components inside components.",
`function App() {
  return (
    <div>
      <Welcome />
      <Card />
    </div>
  );
}`],
      ],
      challenges: [
        {
          id: "react-1-a",
          title: "Your first component",
          task: "Write a component <code>Welcome</code> that returns an <code>&lt;h1&gt;</code> with the text <code>Hello, React!</code>.",
          starter: `function Welcome() {
  // return some JSX
}`,
          solution: `function Welcome() {
  return <h1>Hello, React!</h1>;
}`,
          hint: "return <h1>Hello, React!</h1>;",
          preview: "<Welcome />",
          tests: [
            ["renders an <h1>", 'render(<Welcome />); ok($("h1"), "No <h1> found")'],
            ['the <h1> says "Hello, React!"', 'render(<Welcome />); eq($("h1") && $("h1").textContent, "Hello, React!")'],
          ],
        },
        {
          id: "react-1-b",
          title: "Profile card",
          task: "Write <code>ProfileCard</code>: a <code>&lt;div className=\"card\"&gt;</code> containing an <code>&lt;h2&gt;</code> with the name and a <code>&lt;p&gt;</code> saying <code>Course: BCA</code>. Use the variables with <code>{ }</code>.",
          starter: `function ProfileCard() {
  const name = "Riya";
  const course = "BCA";

  return null; // replace null with your JSX ( <div className="card"> ... </div> )
}`,
          solution: `function ProfileCard() {
  const name = "Riya";
  const course = "BCA";

  return (
    <div className="card">
      <h2>{name}</h2>
      <p>Course: {course}</p>
    </div>
  );
}`,
          hint: "<div className=\"card\"><h2>{name}</h2><p>Course: {course}</p></div>",
          preview: "<ProfileCard />",
          tests: [
            ['has a div with className "card"', 'render(<ProfileCard />); ok($(".card"), "No element with className=\\"card\\"")'],
            ["the h2 shows Riya", 'render(<ProfileCard />); eq($(".card h2") && $(".card h2").textContent, "Riya")'],
            ['the p says "Course: BCA"', 'render(<ProfileCard />); eq($(".card p") && $(".card p").textContent, "Course: BCA")'],
          ],
        },
      ],
      quiz: [
        { q: "Which is a valid component name?", a: ["profileCard", "ProfileCard", "profile-card"], c: 1, why: "Components must start with a capital letter, or React treats them as HTML tags." },
        { q: "In JSX, how do you add a CSS class?", a: ["class=\"box\"", "className=\"box\"", "css=\"box\""], c: 1, why: "class is a reserved word in JavaScript, so JSX uses className." },
        { q: "How do you show the variable count inside JSX?", a: ["{count}", "${count}", "(count)"], c: 0, why: "Curly braces switch from JSX into JavaScript." },
      ],
    },
    // ------------------------------------------------------------ 2
    {
      id: "react-2",
      title: "Props",
      lesson: [
        ["Passing data in", "Props are like function arguments for components. The parent passes them as attributes; the child receives one object.",
`function Greeting(props) {
  return <p>Hello, {props.name}!</p>;
}

<Greeting name="Ravi" />   // Hello, Ravi!`],
        ["Destructure props", "Most people destructure right in the parameter list. Numbers and other non-text values go in <code>{ }</code>.",
`function StudentCard({ name, marks }) {
  return <p>{name}: {marks}</p>;
}

<StudentCard name="Priya" marks={91} />`],
        ["Showing things conditionally", "Use a ternary <code>condition ? a : b</code> to choose what to render, or <code>&amp;&amp;</code> to show something only when true.",
`function Result({ marks }) {
  return (
    <div>
      {marks >= 40 ? <span>Pass</span> : <span>Fail</span>}
      {marks > 90 && <strong>Topper!</strong>}
    </div>
  );
}`],
      ],
      challenges: [
        {
          id: "react-2-a",
          title: "Greeting with a prop",
          task: "Write <code>Greeting</code> that takes a <code>name</code> prop and renders <code>&lt;p&gt;Hello, NAME!&lt;/p&gt;</code>.",
          starter: `function Greeting({ name }) {
  // your code here
}`,
          solution: `function Greeting({ name }) {
  return <p>Hello, {name}!</p>;
}`,
          hint: "return <p>Hello, {name}!</p>;",
          preview: `<div><Greeting name="Riya" /><Greeting name="Kabir" /></div>`,
          tests: [
            ['name="Riya"', 'render(<Greeting name="Riya" />); eq($("p") && $("p").textContent, "Hello, Riya!")'],
            ['name="Kabir"', 'render(<Greeting name="Kabir" />); eq($("p") && $("p").textContent, "Hello, Kabir!")'],
          ],
        },
        {
          id: "react-2-b",
          title: "Pass or fail",
          task: "Write <code>StudentCard</code> with props <code>name</code>, <code>course</code>, <code>marks</code>. Render an <code>&lt;h3&gt;</code> with the name, a <code>&lt;p&gt;</code> with the course, and <code>&lt;span className=\"pass\"&gt;Pass&lt;/span&gt;</code> if marks are 40 or more, otherwise <code>&lt;span className=\"fail\"&gt;Fail&lt;/span&gt;</code>. Wrap it all in <code>&lt;div className=\"card\"&gt;</code>.",
          starter: `function StudentCard({ name, course, marks }) {
  return (
    <div className="card">
      {/* your JSX here */}
    </div>
  );
}`,
          solution: `function StudentCard({ name, course, marks }) {
  return (
    <div className="card">
      <h3>{name}</h3>
      <p>{course}</p>
      {marks >= 40 ? <span className="pass">Pass</span> : <span className="fail">Fail</span>}
    </div>
  );
}`,
          hint: '{marks >= 40 ? <span className="pass">Pass</span> : <span className="fail">Fail</span>}',
          preview: `<div><StudentCard name="Priya" course="BTech" marks={91} /><br /><StudentCard name="Kabir" course="BSc" marks={32} /></div>`,
          tests: [
            ["shows name and course", 'render(<StudentCard name="Priya" course="BTech" marks={91} />); eq($("h3") && $("h3").textContent, "Priya"); eq($("p") && $("p").textContent, "BTech")'],
            ["91 marks shows Pass", 'render(<StudentCard name="Priya" course="BTech" marks={91} />); ok($(".pass"), "No .pass span"); ok(!$(".fail"), "Fail should not show")'],
            ["32 marks shows Fail", 'render(<StudentCard name="Kabir" course="BSc" marks={32} />); ok($(".fail"), "No .fail span"); ok(!$(".pass"), "Pass should not show")'],
            ["exactly 40 is a Pass", 'render(<StudentCard name="A" course="B" marks={40} />); ok($(".pass"), "40 should pass")'],
          ],
        },
      ],
      quiz: [
        { q: "How do you pass the number 20 as a prop?", a: ['age="20"', "age={20}", "age=20"], c: 1, why: 'Quotes make text. { } passes a real number.' },
        { q: "Can a child component change its props?", a: ["Yes, any time", "No, props are read-only", "Only numbers"], c: 1, why: "Props flow down from the parent. To change data, use state." },
        { q: "{isAdmin && <Button />} shows the button when…", a: ["isAdmin is true", "isAdmin is false", "always"], c: 0, why: "&& renders the right side only when the left side is true." },
      ],
    },
    // ------------------------------------------------------------ 3
    {
      id: "react-3",
      title: "State with useState",
      lesson: [
        ["Data that changes", "<b>State</b> is data a component remembers. When you update it, React redraws the component. <code>useState</code> gives you the value and a function to change it.",
`function Counter() {
  const [count, setCount] = useState(0); // starts at 0

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+</button>
    </div>
  );
}`],
        ["Events", "Pass a function to <code>onClick</code>. Don't call it: <code>onClick={handle}</code> or <code>onClick={() => ...}</code>, not <code>onClick={handle()}</code>.", ""],
        ["Never change state directly", "<code>count = 5</code> does nothing on screen. Always use the setter. For objects and arrays, give it a <b>new</b> copy.",
`setUser({ ...user, age: 21 });      // object: copy with spread
setTodos([...todos, newTodo]);      // array: add to a copy`],
        ["True / false state", "Booleans are perfect for show/hide.",
`const [open, setOpen] = useState(false);
<button onClick={() => setOpen(!open)}>{open ? "Close" : "Open"}</button>
{open && <p>Menu</p>}`],
      ],
      challenges: [
        {
          id: "react-3-a",
          title: "Counter",
          task: "Write <code>Counter</code>: a <code>&lt;p&gt;</code> showing <code>Count: N</code> (starting at 0), a <code>+</code> button that adds 1 and a <code>-</code> button that subtracts 1.",
          starter: `function Counter() {
  // const [count, setCount] = useState(0);

  return (
    <div>
      {/* p, + button, - button */}
    </div>
  );
}`,
          solution: `function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+</button>
      <button onClick={() => setCount(count - 1)}>-</button>
    </div>
  );
}`,
          hint: "<button onClick={() => setCount(count + 1)}>+</button>",
          preview: "<Counter />",
          tests: [
            ['starts at "Count: 0"', 'render(<Counter />); eq($("p") && $("p").textContent, "Count: 0")'],
            ["+ twice makes 2", 'render(<Counter />); await click(btn("+")); await click(btn("+")); eq($("p").textContent, "Count: 2")'],
            ["- goes down", 'render(<Counter />); await click(btn("+")); await click(btn("-")); await click(btn("-")); eq($("p").textContent, "Count: -1")'],
          ],
        },
        {
          id: "react-3-b",
          title: "Show and hide",
          task: "Write <code>Secret</code>: a button that says <code>Show</code>. Clicking it shows <code>&lt;p className=\"secret\"&gt;React is fun!&lt;/p&gt;</code> and the button changes to <code>Hide</code>. Clicking again hides it.",
          starter: `function Secret() {
  // a true/false state

  return (
    <div>
      {/* button + the secret */}
    </div>
  );
}`,
          solution: `function Secret() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setOpen(!open)}>{open ? "Hide" : "Show"}</button>
      {open && <p className="secret">React is fun!</p>}
    </div>
  );
}`,
          hint: "const [open, setOpen] = useState(false); then {open && <p className=\"secret\">React is fun!</p>}",
          preview: "<Secret />",
          tests: [
            ["hidden at first, button says Show", 'render(<Secret />); ok(!$(".secret"), "The secret should start hidden"); ok(btn("Show"), "No button saying Show")'],
            ["clicking Show reveals it", 'render(<Secret />); await click(btn("Show")); eq($(".secret") && $(".secret").textContent, "React is fun!"); ok(btn("Hide"), "Button should now say Hide")'],
            ["clicking Hide hides it again", 'render(<Secret />); await click(btn("Show")); await click(btn("Hide")); ok(!$(".secret"), "Should be hidden again")'],
          ],
        },
      ],
      quiz: [
        { q: "What does useState(0) give you?", a: ["just the number 0", "[value, setValue]", "a function"], c: 1, why: "An array with the current value and a function to update it." },
        { q: "Which correctly runs handleClick when clicked?", a: ["onClick={handleClick()}", "onClick={handleClick}", "onclick=\"handleClick\""], c: 1, why: "Pass the function itself. With () it runs immediately during render." },
        { q: "How do you add item to a todos state array?", a: ["todos.push(item)", "setTodos([...todos, item])", "todos = [item]"], c: 1, why: "Give React a new array so it notices the change." },
      ],
    },
    // ------------------------------------------------------------ 4
    {
      id: "react-4",
      title: "Lists and forms",
      lesson: [
        ["Rendering lists", "Use <code>map</code> to turn an array into elements. Each needs a unique <code>key</code> (usually the id) so React can track it.",
`function StudentList({ students }) {
  return (
    <ul>
      {students.map((s) => (
        <li key={s.id}>{s.name}</li>
      ))}
    </ul>
  );
}`],
        ["Controlled inputs", "Keep what's typed in state: <code>value</code> shows the state and <code>onChange</code> updates it.",
`const [name, setName] = useState("");

<input value={name} onChange={(e) => setName(e.target.value)} />
<p>You typed: {name}</p>`],
        ["Adding to a list", "Combine both: an input, a button, and a list in state.",
`const [items, setItems] = useState([]);
const [text, setText] = useState("");

function add() {
  if (!text.trim()) return;     // ignore empty
  setItems([...items, text]);   // new array
  setText("");                  // clear the box
}`],
      ],
      challenges: [
        {
          id: "react-4-a",
          title: "Student list",
          task: "Write <code>StudentList</code> that takes a <code>students</code> prop (array of <code>{ id, name }</code>) and renders a <code>&lt;ul&gt;</code> with one <code>&lt;li&gt;</code> per name. If the array is empty, render <code>&lt;p&gt;No students yet&lt;/p&gt;</code> instead.",
          starter: `function StudentList({ students }) {
  // your code here
}`,
          solution: `function StudentList({ students }) {
  if (students.length === 0) {
    return <p>No students yet</p>;
  }
  return (
    <ul>
      {students.map((s) => (
        <li key={s.id}>{s.name}</li>
      ))}
    </ul>
  );
}`,
          hint: "students.map((s) => <li key={s.id}>{s.name}</li>) inside a <ul>",
          preview: `<StudentList students={[{ id: 1, name: "Ravi" }, { id: 2, name: "Priya" }, { id: 3, name: "Arjun" }]} />`,
          tests: [
            ["three students give three <li>", 'render(<StudentList students={[{ id: 1, name: "Ravi" }, { id: 2, name: "Priya" }, { id: 3, name: "Arjun" }]} />); eq($$("li").map((li) => li.textContent), ["Ravi", "Priya", "Arjun"])'],
            ["they're inside a <ul>", 'render(<StudentList students={[{ id: 1, name: "Ravi" }]} />); ok($("ul li"), "Put the <li> items inside a <ul>")'],
            ["empty array shows the message", 'render(<StudentList students={[]} />); eq($("p") && $("p").textContent, "No students yet"); eq($$("li").length, 0)'],
          ],
        },
        {
          id: "react-4-b",
          title: "Live greeting",
          task: "Write <code>NameForm</code>: an <code>&lt;input&gt;</code> and a <code>&lt;p&gt;</code> that says <code>Hello, NAME!</code> as you type. When the box is empty, say <code>Hello, stranger!</code>.",
          starter: `function NameForm() {
  // state for the name

  return (
    <div>
      {/* input + p */}
    </div>
  );
}`,
          solution: `function NameForm() {
  const [name, setName] = useState("");

  return (
    <div>
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <p>Hello, {name || "stranger"}!</p>
    </div>
  );
}`,
          hint: "<p>Hello, {name || \"stranger\"}!</p>",
          preview: "<NameForm />",
          tests: [
            ['empty says "Hello, stranger!"', 'render(<NameForm />); eq($("p") && $("p").textContent, "Hello, stranger!")'],
            ["typing Riya updates the text", 'render(<NameForm />); await type($("input"), "Riya"); eq($("p").textContent, "Hello, Riya!")'],
          ],
        },
        {
          id: "react-4-c",
          title: "Todo adder",
          task: "Write <code>TodoApp</code>: an <code>&lt;input&gt;</code>, a button <code>Add</code>, and a <code>&lt;ul&gt;</code> of todos. Clicking Add puts the typed text at the end of the list and clears the input. Ignore empty text.",
          starter: `function TodoApp() {
  // state: the list, and the text being typed

  return (
    <div>
      {/* input, Add button, ul */}
    </div>
  );
}`,
          solution: `function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");

  function add() {
    if (!text.trim()) return;
    setTodos([...todos, text]);
    setText("");
  }

  return (
    <div>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={add}>Add</button>
      <ul>
        {todos.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
    </div>
  );
}`,
          hint: "Two useState calls. In add(): setTodos([...todos, text]); setText(\"\");",
          preview: "<TodoApp />",
          tests: [
            ["adds a todo", 'render(<TodoApp />); await type($("input"), "Learn React"); await click(btn("Add")); eq($$("li").map((l) => l.textContent), ["Learn React"])'],
            ["clears the input after adding", 'render(<TodoApp />); await type($("input"), "Learn React"); await click(btn("Add")); eq($("input").value, "")'],
            ["adds to the end", 'render(<TodoApp />); await type($("input"), "One"); await click(btn("Add")); await type($("input"), "Two"); await click(btn("Add")); eq($$("li").map((l) => l.textContent), ["One", "Two"])'],
            ["ignores empty text", 'render(<TodoApp />); await click(btn("Add")); eq($$("li").length, 0)'],
          ],
        },
      ],
      quiz: [
        { q: "Why does each list item need a key?", a: ["For CSS", "So React can tell items apart when the list changes", "Keys are optional decoration"], c: 1, why: "Keys let React update the right item instead of redrawing everything." },
        { q: "In onChange={(e) => setName(e.target.value)}, what is e.target.value?", a: ["the input's current text", "the old state", "the key pressed"], c: 0, why: "e.target is the input element, and value is its text." },
        { q: "What does {name || \"stranger\"} show when name is \"\"?", a: ["nothing", "stranger", "an error"], c: 1, why: "An empty string counts as false, so || uses the right side." },
      ],
    },
    // ------------------------------------------------------------ 5
    {
      id: "react-5",
      title: "useEffect and your API",
      lesson: [
        ["Run code after rendering", "<code>useEffect</code> runs code after the component appears. With an empty array <code>[]</code> it runs <b>once</b>, which is perfect for loading data.",
`useEffect(() => {
  console.log("Component appeared!");
}, []); // [] = only once`],
        ["Load data from your Express API", "This is the moment MERN comes together: React calls Express, Express asks MongoDB, and the JSON comes back to React.",
`function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/students");
      const data = await res.json();
      setStudents(data);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <p>Loading...</p>;
  return <ul>{students.map((s) => <li key={s.id}>{s.name}</li>)}</ul>;
}`],
        ["Check for errors", "<code>fetch</code> doesn't throw on 404 or 500. Check <code>res.ok</code> and show a friendly message.",
`const res = await fetch("/api/students");
if (!res.ok) {
  setError("Could not load students");
  return;
}`],
        ["Why is useEffect async inside?", "The function you give useEffect can't be async itself, so write an async function inside and call it.", ""],
      ],
      challenges: [
        {
          id: "react-5-a",
          title: "Load students",
          task: "Write <code>Students</code>. On first render it fetches <code>/api/students</code>. While waiting show <code>&lt;p&gt;Loading...&lt;/p&gt;</code>; then show a <code>&lt;ul&gt;</code> with each student's name in an <code>&lt;li&gt;</code>.",
          setup: `window.__beforePreview = () => mockFetch([{ id: 1, name: "Ravi" }, { id: 2, name: "Priya" }, { id: 3, name: "Arjun" }], { delay: 600 });`,
          starter: `function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // useEffect: fetch "/api/students" once

  // show Loading... or the list
}`,
          solution: `function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/students");
      const data = await res.json();
      setStudents(data);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <p>Loading...</p>;
  return (
    <ul>
      {students.map((s) => (
        <li key={s.id}>{s.name}</li>
      ))}
    </ul>
  );
}`,
          hint: "Copy the pattern from the lesson: an async load() function inside useEffect(() => { ... }, []).",
          preview: "<Students />",
          tests: [
            ["shows Loading... first", 'mockFetch([{ id: 1, name: "Ravi" }, { id: 2, name: "Priya" }], { delay: 60 }); render(<Students />); eq($("p") && $("p").textContent, "Loading...")'],
            ["calls /api/students", 'mockFetch([{ id: 1, name: "Ravi" }], { delay: 10 }); render(<Students />); await tick(60); eq(fetchCalls[0], "/api/students")'],
            ["then shows the names", 'mockFetch([{ id: 1, name: "Ravi" }, { id: 2, name: "Priya" }], { delay: 20 }); render(<Students />); await tick(100); eq($$("li").map((l) => l.textContent), ["Ravi", "Priya"])'],
            ["fetches only once", 'mockFetch([{ id: 1, name: "Ravi" }], { delay: 10 }); render(<Students />); await tick(120); eq(fetchCalls.length, 1, "useEffect should have [] so it runs once")'],
          ],
        },
        {
          id: "react-5-b",
          title: "Count, or show the error",
          task: "Write <code>StudentCount</code>. It fetches <code>/api/students</code> and shows <code>&lt;p&gt;Total students: N&lt;/p&gt;</code>. If the response is not OK (<code>res.ok</code> is false), show <code>&lt;p&gt;Could not load students&lt;/p&gt;</code>. Before loading, show <code>&lt;p&gt;Loading...&lt;/p&gt;</code>.",
          setup: `window.__beforePreview = () => mockFetch([{ id: 1, name: "Ravi" }, { id: 2, name: "Priya" }], { delay: 600 });`,
          starter: `function StudentCount() {
  const [count, setCount] = useState(null);
  const [error, setError] = useState("");

  // useEffect + fetch, check res.ok

  // show the error, Loading..., or the total
}`,
          solution: `function StudentCount() {
  const [count, setCount] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/students");
      if (!res.ok) {
        setError("Could not load students");
        return;
      }
      const data = await res.json();
      setCount(data.length);
    }
    load();
  }, []);

  if (error) return <p>{error}</p>;
  if (count === null) return <p>Loading...</p>;
  return <p>Total students: {count}</p>;
}`,
          hint: "if (!res.ok) { setError(\"Could not load students\"); return; } then setCount(data.length).",
          preview: "<StudentCount />",
          tests: [
            ["shows Loading... first", 'mockFetch([], { delay: 60 }); render(<StudentCount />); eq($("p") && $("p").textContent, "Loading...")'],
            ["3 students gives Total students: 3", 'mockFetch([{ id: 1 }, { id: 2 }, { id: 3 }], { delay: 10 }); render(<StudentCount />); await tick(80); eq($("p") && $("p").textContent, "Total students: 3")'],
            ["a 500 error shows the message", 'mockFetch({ error: "boom" }, { delay: 10, status: 500 }); render(<StudentCount />); await tick(80); eq($("p") && $("p").textContent, "Could not load students")'],
          ],
        },
      ],
      quiz: [
        { q: "useEffect(fn, []) runs…", a: ["on every render", "once, after the first render", "never"], c: 1, why: "The empty array means it has nothing to watch, so it runs one time." },
        { q: "fetch gets a 404. What happens?", a: ["fetch throws an error", "res.ok is false", "React crashes"], c: 1, why: "fetch only throws on network failure. Check res.ok for HTTP errors." },
        { q: "In MERN, which line in React talks to your server?", a: ["useState([])", "fetch(\"/api/students\")", "Student.find()"], c: 1, why: "React calls the Express API with fetch. Student.find() runs on the server." },
      ],
    },
  ],
});
