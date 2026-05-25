import { useRef, useEffect } from 'react';

export default function OtpInput({ length = 6, value = '', onChange }) {
  const inputRefs = useRef([]);

  useEffect(() => {
    if (inputRefs.current[0] && !value) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleChange = (e, index) => {
    const val = e.target.value;
    const lastChar = val.slice(-1);
    
    // Allow only numbers or space (empty)
    if (lastChar && isNaN(lastChar) && lastChar !== ' ') return;

    const paddedValue = value.padEnd(length, ' ').split('');
    paddedValue[index] = lastChar || ' ';
    onChange(paddedValue.join(''));

    // Auto-focus next input if a number was typed
    if (lastChar && lastChar !== ' ' && index < length - 1) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const paddedValue = value.padEnd(length, ' ').split('');
      
      if (paddedValue[index] !== ' ') {
        paddedValue[index] = ' ';
        onChange(paddedValue.join(''));
      } else if (index > 0) {
        paddedValue[index - 1] = ' ';
        onChange(paddedValue.join(''));
        inputRefs.current[index - 1].focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1].focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text/plain').replace(/\D/g, '').slice(0, length);
    if (!pastedData) return;

    const paddedValue = pastedData.padEnd(length, ' ');
    onChange(paddedValue);
    
    const nextIndex = Math.min(pastedData.length, length - 1);
    inputRefs.current[nextIndex].focus();
  };

  const otpArray = value.padEnd(length, ' ').split('');

  return (
    <div className="flex justify-between gap-2" onPaste={handlePaste}>
      {otpArray.map((val, index) => (
        <input
          key={index}
          ref={(el) => (inputRefs.current[index] = el)}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          value={val}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          className="w-12 h-14 sm:w-14 sm:h-16 text-center text-xl sm:text-2xl font-bold bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white rounded-xl focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none transition-all"
        />
      ))}
    </div>
  );
}
