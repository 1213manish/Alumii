import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import './CareerBento.css';

export default function CareerBento({ items, className = '' }) {
  return <div className={`career-bento ${className}`}>
    {items.map((item, index) => {
      const Icon = item.icon;
      return <Link
        key={item.id || item.label}
        to={item.href}
        className={`career-bento__card pointer-glow ${item.size || ''}`}
        style={{ '--card-accent': item.accent || '#e87524', '--card-delay': `${index * 65}ms` }}
      >
        <div className="career-bento__topline">
          <span className="career-bento__icon"><Icon size={18} strokeWidth={2}/></span>
          <span className="career-bento__label">{item.label}</span>
          <ArrowUpRight className="career-bento__arrow" size={17}/>
        </div>
        <div className="career-bento__body">
          <div className="career-bento__metric">{item.metric}</div>
          <p className="career-bento__description">{item.description}</p>
        </div>
        {item.visual && <div className="career-bento__visual">{item.visual}</div>}
        {item.footer && <div className="career-bento__footer">{item.footer}</div>}
      </Link>;
    })}
  </div>;
}
