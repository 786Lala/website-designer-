import { useState } from 'react'
import { AlertCircle, Check, CheckCircle2 } from 'lucide-react'
import type { ComponentStylePreset } from '../../types/designSystem'

export function StatesScene({ compStyle }: { compStyle: ComponentStylePreset }) {
  const [checkedA, setCheckedA] = useState(true)
  const [checkedB, setCheckedB] = useState(false)
  const [toggleOn, setToggleOn] = useState(true)

  const stateCards = [
    {
      name: 'Default',
      inputVal: 'meridian-prod',
      borderColor: 'var(--ds-border)',
      helper: 'Standard idle input surface and border.',
      helperColor: 'var(--ds-text-muted)',
      disabled: false,
      forceFocus: false,
      forceHover: false,
      btnLabel: 'Default Action',
    },
    {
      name: 'Hover',
      inputVal: 'meridian-prod',
      borderColor: 'var(--ds-text-muted)',
      helper: 'Elevated border contrast on pointer hover.',
      helperColor: 'var(--ds-text-muted)',
      disabled: false,
      forceFocus: false,
      forceHover: true,
      btnLabel: 'Hovered Action',
    },
    {
      name: 'Focus',
      inputVal: 'meridian-prod',
      borderColor: 'var(--ds-focus-ring-color)',
      helper: 'Keyboard focus ring using active focus tokens.',
      helperColor: 'var(--ds-primary)',
      disabled: false,
      forceFocus: true,
      forceHover: false,
      btnLabel: 'Focused Action',
    },
    {
      name: 'Disabled',
      inputVal: 'Locked workspace',
      borderColor: 'var(--ds-border)',
      helper: 'Non-interactive muted control (50% opacity).',
      helperColor: 'var(--ds-text-muted)',
      disabled: true,
      forceFocus: false,
      forceHover: false,
      btnLabel: 'Disabled Action',
    },
    {
      name: 'Error',
      inputVal: 'invalid slug!!',
      borderColor: 'var(--ds-error)',
      helper: 'Slug may only contain lowercase letters and hyphens.',
      helperColor: 'var(--ds-error)',
      disabled: false,
      forceFocus: false,
      forceHover: false,
      btnLabel: 'Destructive',
      semantic: 'error' as const,
    },
    {
      name: 'Success',
      inputVal: 'meridian-v2',
      borderColor: 'var(--ds-success)',
      helper: 'Identifier is available and passes all checks.',
      helperColor: 'var(--ds-success)',
      disabled: false,
      forceFocus: false,
      forceHover: false,
      btnLabel: 'Confirmed',
      semantic: 'success' as const,
    },
  ]

  return (
    <div className="px-4 @[520px]:px-7 @[760px]:px-10 py-8 space-y-6">
      <div>
        <h2 className="ds-heading leading-tight" style={{ fontSize: 'var(--ds-text-h2)' }}>
          Interactive States &amp; Form Stress Test
        </h2>
        <p className="mt-1" style={{ color: 'var(--ds-text-muted)', fontSize: 'var(--ds-text-small)' }}>
          Side-by-side matrix verifying Default, Hover, Focus, Disabled, Error, and Success tokens.
        </p>
      </div>

      {/* 6-State Input & Button Grid */}
      <div className="grid grid-cols-1 @[560px]:grid-cols-2 @[820px]:grid-cols-3 gap-4">
        {stateCards.map((item) => (
          <div
            key={item.name}
            className="ds-surface ds-transition flex flex-col justify-between gap-4"
            style={{ padding: 'var(--ds-card-pad)' }}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold" style={{ color: 'var(--ds-text)' }}>
                  {item.name}
                </span>
                <span
                  className="px-2 py-0.5 text-[10px] font-medium"
                  style={{
                    backgroundColor:
                      item.semantic === 'error'
                        ? 'var(--ds-error-soft)'
                        : item.semantic === 'success'
                          ? 'var(--ds-success-soft)'
                          : 'var(--ds-secondary)',
                    color:
                      item.semantic === 'error'
                        ? 'var(--ds-error)'
                        : item.semantic === 'success'
                          ? 'var(--ds-success)'
                          : 'var(--ds-secondary-fg)',
                    borderRadius: 'var(--ds-radius-badge)',
                  }}
                >
                  :{item.name.toLowerCase()}
                </span>
              </div>

              <div className="space-y-1.5">
                <input
                  type="text"
                  readOnly
                  disabled={item.disabled}
                  value={item.inputVal}
                  data-style={compStyle}
                  aria-label={`${item.name} input sample`}
                  className="ds-input disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    borderColor: item.borderColor,
                    outline: item.forceFocus
                      ? 'var(--ds-focus-ring-width) solid var(--ds-focus-ring-color)'
                      : undefined,
                    outlineOffset: item.forceFocus ? 'var(--ds-focus-ring-offset)' : undefined,
                  }}
                />
                <p
                  className="text-[11px] flex items-center gap-1 leading-snug"
                  style={{ color: item.helperColor }}
                >
                  {item.semantic === 'error' && (
                    <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                  )}
                  {item.semantic === 'success' && (
                    <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                  )}
                  <span>{item.helper}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={item.disabled}
              data-style={compStyle}
              className="ds-btn ds-btn-primary w-full disabled:opacity-45 disabled:cursor-not-allowed"
              style={{
                backgroundColor:
                  item.semantic === 'error'
                    ? 'var(--ds-error)'
                    : item.semantic === 'success'
                      ? 'var(--ds-success)'
                      : undefined,
                color:
                  item.semantic === 'error'
                    ? 'var(--ds-error-fg)'
                    : item.semantic === 'success'
                      ? 'var(--ds-success-fg)'
                      : undefined,
                filter: item.forceHover ? 'brightness(1.08)' : undefined,
                outline: item.forceFocus
                  ? 'var(--ds-focus-ring-width) solid var(--ds-focus-ring-color)'
                  : undefined,
                outlineOffset: item.forceFocus ? 'var(--ds-focus-ring-offset)' : undefined,
              }}
            >
              {item.btnLabel}
            </button>
          </div>
        ))}
      </div>

      {/* Interactive Checkboxes & Toggles Row */}
      <div
        className="ds-surface ds-transition grid grid-cols-1 @[600px]:grid-cols-3 gap-4"
        style={{ padding: 'var(--ds-card-pad)' }}
      >
        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <button
            type="button"
            role="checkbox"
            aria-checked={checkedA}
            onClick={() => setCheckedA((v) => !v)}
            className="ds-focusable w-5 h-5 flex items-center justify-center border shrink-0 cursor-pointer"
            style={{
              backgroundColor: checkedA ? 'var(--ds-primary)' : 'var(--ds-bg)',
              borderColor: checkedA ? 'var(--ds-primary)' : 'var(--ds-border)',
              color: 'var(--ds-primary-fg)',
              borderRadius: 'calc(var(--ds-radius-badge) * 0.6)',
            }}
          >
            {checkedA && <Check className="w-3.5 h-3.5 stroke-[2.75]" aria-hidden="true" />}
          </button>
          <span className="text-xs font-medium" style={{ color: 'var(--ds-text)' }}>
            Checked checkbox
          </span>
        </label>

        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <button
            type="button"
            role="checkbox"
            aria-checked={checkedB}
            onClick={() => setCheckedB((v) => !v)}
            className="ds-focusable w-5 h-5 flex items-center justify-center border shrink-0 cursor-pointer"
            style={{
              backgroundColor: checkedB ? 'var(--ds-success)' : 'var(--ds-bg)',
              borderColor: checkedB ? 'var(--ds-success)' : 'var(--ds-error)',
              color: 'var(--ds-success-fg)',
              borderRadius: 'calc(var(--ds-radius-badge) * 0.6)',
            }}
          >
            {checkedB && <Check className="w-3.5 h-3.5 stroke-[2.75]" aria-hidden="true" />}
          </button>
          <span className="text-xs font-medium" style={{ color: checkedB ? 'var(--ds-success)' : 'var(--ds-error)' }}>
            {checkedB ? 'Consent verified' : 'Required consent'}
          </span>
        </label>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium" style={{ color: 'var(--ds-text)' }}>
            Live toggle switch
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={toggleOn}
            aria-label="Live toggle switch"
            onClick={() => setToggleOn((v) => !v)}
            className="ds-transition relative w-11 h-6 shrink-0 cursor-pointer border rounded-full"
            style={{
              backgroundColor: toggleOn ? 'var(--ds-primary)' : 'var(--ds-secondary)',
              borderColor: toggleOn ? 'var(--ds-primary)' : 'var(--ds-border)',
            }}
          >
            <span
              className="ds-transition block w-4 h-4 rounded-full"
              style={{
                backgroundColor: toggleOn ? 'var(--ds-primary-fg)' : 'var(--ds-text-muted)',
                transform: toggleOn ? 'translateX(22px)' : 'translateX(3px)',
              }}
            />
          </button>
        </div>
      </div>
    </div>
  )
}
