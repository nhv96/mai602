const STEPS = ['Paste ad', 'Check details', 'Price result', 'Cost to Sweden']

// current: 1 to 4. Steps before it show "OK".
export function Stepper({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <ol className="stepper">
      {STEPS.map((name, i) => {
        const n = i + 1
        const state = n < current ? 'done' : n === current ? 'current' : 'todo'
        return (
          <li key={name} className={`step step-${state}`}>
            <span className="step-circle">{state === 'done' ? 'OK' : n}</span>
            {name}
          </li>
        )
      })}
    </ol>
  )
}
