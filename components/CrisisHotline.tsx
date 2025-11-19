
import React from 'react';
import { Phone, MessageSquare, Globe, AlertTriangle, ExternalLink } from 'lucide-react';

const CrisisHotline: React.FC = () => {
  const resources = [
    {
      title: "Mental Health",
      number: "1199",
      sms: "1199",
      web: "mentalhealth.go.ke",
      color: "bg-blue-50 text-blue-800 border-blue-200"
    },
    {
      title: "Gender-Based Violence",
      number: "1195",
      sms: "1195",
      web: "gender.go.ke",
      color: "bg-purple-50 text-purple-800 border-purple-200"
    },
    {
      title: "Suicide Prevention",
      number: "0800 723 400",
      sms: "20358",
      web: "findahelpline.com",
      fullUrl: "https://findahelpline.com/countries/ke/topics/suicidal-thoughts",
      color: "bg-rose-50 text-rose-800 border-rose-200"
    }
  ];

  return (
    <div className="max-w-4xl mx-auto animate-in zoom-in-95 duration-500">
      <div className="bg-red-50 border border-red-200 rounded-3xl p-8 text-center mb-8 shadow-sm">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse-slow">
          <AlertTriangle size={32} />
        </div>
        <h2 className="text-3xl font-bold text-red-800 mb-2">You Are Not Alone</h2>
        <p className="text-red-700 max-w-xl mx-auto font-medium">
          If you are in immediate danger or experiencing a crisis, please contact these free, confidential services immediately.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {resources.map((res, idx) => (
          <div key={idx} className={`p-6 rounded-2xl border ${res.color} flex flex-col gap-4 transition-all hover:-translate-y-1 shadow-sm hover:shadow-md relative group`}>
            <h3 className="font-bold text-xl">{res.title}</h3>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/50 rounded-full"><Phone size={18} /></div>
                <span className="font-mono font-bold text-lg tracking-wide">{res.number}</span>
              </div>
              {res.sms && (
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/50 rounded-full"><MessageSquare size={18} /></div>
                  <span className="font-mono">SMS: {res.sms}</span>
                </div>
              )}
              {res.web && (
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/50 rounded-full"><Globe size={18} /></div>
                  <a 
                    href={(res as any).fullUrl || `https://${res.web}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="underline hover:text-opacity-80 truncate block flex-1 font-medium"
                  >
                    {(res as any).fullUrl ? "Find A Helpline" : res.web}
                  </a>
                  <ExternalLink size={14} className="opacity-50" />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center opacity-60 text-sm max-w-2xl mx-auto">
        <p className="mb-2">Mind Haven is an AI companion and not a replacement for professional medical help.</p>
        <p className="font-bold">In a life-threatening emergency, call your local emergency services immediately.</p>
      </div>
    </div>
  );
};

export default CrisisHotline;
