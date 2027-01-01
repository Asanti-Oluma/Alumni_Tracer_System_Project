import { useNavigate } from "react-router-dom";
import EmploymentForm from "../../components/alumni/EmploymentForm.jsx";
import { PageTitle, Panel } from "../../components/alumni/AlumniShared.jsx";

export default function UpdateEmployment() {
  const navigate = useNavigate();
  return (
    <>
      <PageTitle
        eyebrow="Career"
        title="Update employment"
        description="Each submission is saved as a dated record in your employment history."
      />
      <Panel title="Employment information">
        <EmploymentForm onSaved={() => navigate("/alumni/employment")} />
      </Panel>
    </>
  );
}
