import React from 'react';
import { Plane, Filter, Cpu, TrendingUp, ArrowRight, Database, Check } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      number: '01',
      title: 'Flight Details',
      subtitle: 'Input Journey Attributes',
      description: 'User enters airline, source, destination, departure/arrival windows, stops, travel class, flight duration, and booking lead time.',
      icon: Plane,
      color: 'from-blue-500 to-sky-500',
      tag: '9 Raw Features'
    },
    {
      number: '02',
      title: 'Data Processing',
      subtitle: 'Pipeline Feature Transform',
      description: 'Input data is encoded with OrdinalEncoder (mapping 7 categorical features) and merged with numerical duration and days_left in ColumnTransformer.',
      icon: Filter,
      color: 'from-sky-500 to-tealAccent-500',
      tag: 'ColumnTransformer'
    },
    {
      number: '03',
      title: 'Machine Learning',
      subtitle: 'HistGradientBoostingRegressor',
      description: 'Gradient-boosted decision trees evaluate feature interactions, split thresholds, and non-linear pricing curves across historical records.',
      icon: Cpu,
      color: 'from-tealAccent-500 to-emerald-500',
      tag: '150 Estimators'
    },
    {
      number: '04',
      title: 'Fare Prediction',
      subtitle: 'Continuous Point Estimate',
      description: 'The trained model outputs the estimated ticket fare in Indian Rupees (₹), providing transparent evaluation context and lead-time guidance.',
      icon: TrendingUp,
      color: 'from-emerald-500 to-electric-500',
      tag: 'Price Output (INR)'
    }
  ];

  return (
    <section id="how-it-works" className="py-20 md:py-28 bg-aviation-900/60 relative border-t border-aviation-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-aviation-850 border border-tealAccent-500/30 text-xs font-semibold text-tealAccent-400 mb-3">
            <Cpu className="w-3.5 h-3.5" />
            <span>Architecture & Workflow</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            How AirfareIndex Works
          </h2>
          <p className="text-base sm:text-lg text-slate-300 mt-3 leading-relaxed">
            From user journey specifications to scikit-learn regression inference in milliseconds.
          </p>
        </div>

        {/* 4-Step Process: Horizontal on Desktop, Vertical on Mobile */}
        <div className="relative">
          
          {/* Desktop Connecting Line */}
          <div className="hidden lg:block absolute top-1/2 left-8 right-8 h-0.5 bg-gradient-to-r from-electric-500/20 via-tealAccent-500/40 to-electric-500/20 -translate-y-12 z-0" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  className="glass-panel p-6 sm:p-7 rounded-2xl flex flex-col justify-between border border-aviation-800 hover:border-electric-500/40 transition-all duration-300 hover:-translate-y-1 shadow-card-elevated"
                >
                  <div>
                    {/* Top Step Number & Icon */}
                    <div className="flex items-center justify-between mb-5">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${step.color} p-0.5 shadow-md`}>
                        <div className="w-full h-full bg-aviation-900 rounded-[10px] flex items-center justify-center">
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <span className="text-2xl font-black font-mono text-slate-600">
                        {step.number}
                      </span>
                    </div>

                    {/* Badge */}
                    <span className="text-[10px] font-mono font-semibold uppercase px-2.5 py-0.5 rounded-full bg-aviation-800 text-electric-400 border border-aviation-700">
                      {step.tag}
                    </span>

                    {/* Step Title & Subtitle */}
                    <h3 className="text-lg font-bold text-white mt-3 font-sans">
                      {step.title}
                    </h3>
                    <p className="text-xs font-semibold text-slate-400 mt-0.5">
                      {step.subtitle}
                    </p>

                    {/* Description */}
                    <p className="text-xs text-slate-300 mt-3 leading-relaxed font-normal">
                      {step.description}
                    </p>
                  </div>

                  {/* Flow Arrow Indicator */}
                  <div className="pt-5 mt-4 border-t border-aviation-800/80 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-mono">Step {idx + 1} of 4</span>
                    {idx < steps.length - 1 ? (
                      <ArrowRight className="w-4 h-4 text-tealAccent-400 hidden lg:block" />
                    ) : (
                      <Check className="w-4 h-4 text-emerald-400" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Machine Learning Pipeline Explanatory Diagram Box */}
        <div className="mt-14 p-6 sm:p-8 rounded-2xl bg-aviation-950/80 border border-aviation-800">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center lg:text-left">
              <h4 className="text-base font-bold text-white flex items-center justify-center lg:justify-start space-x-2">
                <Database className="w-4 h-4 text-electric-400" />
                <span>Supervised Learning Pipeline In Action</span>
              </h4>
              <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                The input vector <code className="text-electric-300 font-mono">[airline, source_city, departure_time, stops, arrival_time, destination_city, class, duration, days_left]</code> is fed into the exact serialized <code className="text-tealAccent-300 font-mono">airfareindex_model.pkl</code> pipeline without hardcoding or mock layers.
              </p>
            </div>
            <div className="flex items-center space-x-3 text-xs font-mono">
              <span className="px-3 py-1.5 rounded-lg bg-aviation-900 border border-aviation-700 text-slate-300">
                Input (9 features)
              </span>
              <span className="text-slate-500">→</span>
              <span className="px-3 py-1.5 rounded-lg bg-electric-950/80 border border-electric-500/40 text-electric-300">
                ColumnTransformer
              </span>
              <span className="text-slate-500">→</span>
              <span className="px-3 py-1.5 rounded-lg bg-teal-950/80 border border-tealAccent-500/40 text-tealAccent-300">
                HistGradientBoosting
              </span>
              <span className="text-slate-500">→</span>
              <span className="px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300">
                Fare (₹ INR)
              </span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
