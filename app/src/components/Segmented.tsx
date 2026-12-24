type Props<T extends string> = {
  name: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (v: T) => void;
  disabled?: boolean;
};

/** ラジオボタンを横並びの切り替えスイッチ風に見せる（矢印キーで選択できる） */
export function Segmented<T extends string>({
  name,
  options,
  value,
  onChange,
  disabled,
}: Props<T>) {
  return (
    <div className="segmented">
      {options.map(([v, label]) => (
        <label key={v}>
          <input
            type="radio"
            name={name}
            checked={value === v}
            disabled={disabled}
            onChange={() => onChange(v)}
          />
          <span>{label}</span>
        </label>
      ))}
    </div>
  );
}
