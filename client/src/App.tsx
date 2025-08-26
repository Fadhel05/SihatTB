import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import Login from "@/pages/login";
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
import DoctorPatients from "@/pages/doctor-patients";
import DoctorPatientDetail from "@/pages/doctor-patient-detail";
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
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/login" component={Login} />
      
      {/* Patient Routes */}
      <Route path="/patient">
        <ProtectedRoute requiredRole="patient">
          <PatientDashboard />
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
