import { Link } from "wouter";
import { Users, MonitorPlay, LayoutDashboard, BarChart3, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import heroImg from "@assets/image_1772677863892.png";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-slate-50 pt-16 md:pt-24 pb-32">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="max-w-2xl animate-slide-up">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-medium text-sm mb-6">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                  Modern Queue Management
                </div>
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6">
                  Streamline your <span className="text-primary">patient flow</span>
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground mb-8 text-balance">
                  Quecare delivers a frictionless experience from registration to review, 
                  reducing wait times and empowering your clinical staff.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link 
                    href="/register" 
                    className="px-8 py-4 rounded-xl font-semibold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2"
                  >
                    Open Kiosk <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link 
                    href="/admin" 
                    className="px-8 py-4 rounded-xl font-semibold bg-white border border-border text-foreground shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
                  >
                    Staff Login
                  </Link>
                </div>
              </div>
              
              <div className="relative animate-slide-up" style={{ animationDelay: '0.2s' }}>
                <div className="absolute -inset-4 bg-gradient-to-tr from-primary/20 to-accent/20 rounded-3xl blur-2xl"></div>
                <img 
                  src={heroImg} 
                  alt="Quecare System Flow" 
                  className="relative rounded-2xl shadow-2xl border border-white/20 w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Modules Section */}
        <section className="py-24 container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-4">Complete System Modules</h2>
            <p className="text-muted-foreground">Access all parts of the queuing ecosystem from one unified platform.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <ModuleCard 
              href="/register"
              icon={Users}
              title="Patient Registration"
              description="Self-service kiosk for onsite or remote check-in."
              color="bg-blue-50 text-blue-600"
            />
            <ModuleCard 
              href="/display"
              icon={MonitorPlay}
              title="TV Display"
              description="Waiting room screen with real-time ticket calling."
              color="bg-indigo-50 text-indigo-600"
            />
            <ModuleCard 
              href="/admin"
              icon={LayoutDashboard}
              title="Staff Dashboard"
              description="Manage the queue, call patients, and complete service."
              color="bg-emerald-50 text-emerald-600"
            />
            <ModuleCard 
              href="/admin/analytics"
              icon={BarChart3}
              title="Analytics"
              description="Monitor performance, wait times, and satisfaction."
              color="bg-purple-50 text-purple-600"
            />
          </div>
        </section>
      </main>
    </div>
  );
}

function ModuleCard({ href, icon: Icon, title, description, color }: any) {
  return (
    <Link href={href} className="group block h-full">
      <div className="bg-card h-full p-8 rounded-3xl border border-border/50 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-primary/20 transition-all duration-300 relative overflow-hidden">
        <div className={`w-14 h-14 rounded-2xl ${color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-7 h-7" />
        </div>
        <h3 className="text-xl font-bold mb-3">{title}</h3>
        <p className="text-muted-foreground leading-relaxed">{description}</p>
        <div className="absolute bottom-8 right-8 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </Link>
  );
}
