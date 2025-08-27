import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import Login from "@/pages/login";
import Onboarding from "@/pages/onboarding";
import OnboardingDoctor from "@/pages/onboarding-doctor";
import PatientDashboard from "@/pages/patient-dashboard";
import DoctorDashboard from "@/pages/doctor-dashboard";
import Questionnaire from "@/pages/questionnaire";
import Complaints from "@/pages/complaints";
import LabResults from "@/pages/lab-results";
import Appointments from "@/pages/appointments";
import Education from "@/pages/education";
import EducationDetail from "@/pages/education-detail";
import Reminders from "@/pages/reminders";
import Community from "@/pages/community";
import IslamicHealth from "@/pages/islamic-health";
import FastingGuide from "@/pages/fasting-guide";
import DoctorPatients from "@/pages/doctor-patients";
import DoctorPatientDetail from "@/pages/doctor-patient-detail";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ 
  children, 
  requiredRole 
}: { 
  children: React.ReactNode;
  requiredRole?: 'patient' | 'doctor';
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-sihat-blue border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <NotFound />;
  }

  return <>{children}</>;
}

function Router() {
  const { user, loading } = useAuth();
  
  // Auto redirect logic for root path
  if (!loading && user) {
    const currentPath = window.location.pathname;
    if (currentPath === '/') {
      window.history.replaceState({}, '', user.role === 'doctor' ? '/doctor' : '/patient');
    }
  }
  
  return (
    <Switch>
      <Route path="/">
        {loading ? (
          <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin w-8 h-8 border-4 border-sihat-blue border-t-transparent rounded-full"></div>
          </div>
        ) : user ? (
          user.role === 'doctor' ? <DoctorDashboard /> : <PatientDashboard />
        ) : (
          <Login />
        )}
      </Route>
      <Route path="/login" component={Login} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/onboarding/doctor" component={OnboardingDoctor} />
      
      {/* Patient Routes */}
      <Route path="/patient">
        <ProtectedRoute requiredRole="patient">
          <PatientDashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/questionnaire">
        <ProtectedRoute requiredRole="patient">
          <Questionnaire />
        </ProtectedRoute>
      </Route>
      
      <Route path="/patient/questionnaire">
        <ProtectedRoute requiredRole="patient">
          <Questionnaire />
        </ProtectedRoute>
      </Route>
      
      <Route path="/patient/complaints">
        <ProtectedRoute requiredRole="patient">
          <Complaints />
        </ProtectedRoute>
      </Route>
      
      <Route path="/patient/lab-results">
        <ProtectedRoute requiredRole="patient">
          <LabResults />
        </ProtectedRoute>
      </Route>
      
      <Route path="/patient/appointments">
        <ProtectedRoute requiredRole="patient">
          <Appointments />
        </ProtectedRoute>
      </Route>
      
      <Route path="/patient/education">
        <ProtectedRoute requiredRole="patient">
          <Education />
        </ProtectedRoute>
      </Route>
      
      <Route path="/patient/education/:id">
        <ProtectedRoute requiredRole="patient">
          <EducationDetail />
        </ProtectedRoute>
      </Route>
      
      <Route path="/patient/reminders">
        <ProtectedRoute requiredRole="patient">
          <Reminders />
        </ProtectedRoute>
      </Route>
      
      <Route path="/patient/community">
        <ProtectedRoute requiredRole="patient">
          <Community />
        </ProtectedRoute>
      </Route>
      
      <Route path="/patient/islamic-health">
        <ProtectedRoute requiredRole="patient">
          <IslamicHealth />
        </ProtectedRoute>
      </Route>
      
      <Route path="/patient/fasting-guide">
        <ProtectedRoute requiredRole="patient">
          <FastingGuide />
        </ProtectedRoute>
      </Route>
      
      <Route path="/patient/profile">
        <ProtectedRoute requiredRole="patient">
          <Profile />
        </ProtectedRoute>
      </Route>
      
      {/* Doctor Routes */}
      <Route path="/doctor">
        <ProtectedRoute requiredRole="doctor">
          <DoctorDashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/doctor/patients">
        <ProtectedRoute requiredRole="doctor">
          <DoctorPatients />
        </ProtectedRoute>
      </Route>
      
      <Route path="/doctor/patients/:id">
        <ProtectedRoute requiredRole="doctor">
          <DoctorPatientDetail />
        </ProtectedRoute>
      </Route>
      
      <Route path="/doctor/patients/:id/appointments">
        <ProtectedRoute requiredRole="doctor">
          <Appointments />
        </ProtectedRoute>
      </Route>
      
      <Route path="/doctor/patients/:id/lab-results">
        <ProtectedRoute requiredRole="doctor">
          <LabResults />
        </ProtectedRoute>
      </Route>
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
