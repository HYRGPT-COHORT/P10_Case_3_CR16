
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  return (
    <>

      <div className="container text-center mt-5">
        <h1 className="text-danger display-4 fw-bold">
          Issue Tracking System
        </h1>

        <p className="lead mt-3 mb-5">
          Track bugs, manage projects, and collaborate efficiently with your team.
        </p>

        <div className="mb-5">
          <button
            className="btn btn-red me-3 px-4"
            onClick={() => navigate("/signup")}
          >
            Get Started
          </button>

          <button
            className="btn btn-outline-light px-4"
            onClick={() => navigate("/login")}
          >
            Login   
          </button>
        </div>

        <div className="row">
          <div className="col-md-4">
            <div className="card card-dark p-4">
              <h5 className="text-danger">Manage Projects</h5>
              <p>Create and organize multiple projects easily.</p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card card-dark p-4">
              <h5 className="text-danger">Track Issues</h5>
              <p>Monitor bugs, tasks, and features in real-time.</p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card card-dark p-4">
              <h5 className="text-danger">Assign Tasks</h5>
              <p>Communicate and Collaborate with your team efficiently.</p>
            </div>
          </div>
        </div>
      </div>

    </>
  );
}

export default Home;