function CustomModal({
  show,
  title,
  message,
  onClose,
  onConfirm,
  confirmText = "Continue"
}) {
  if (!show) return null;

  return (
    <>
      <div className="modal fade show" style={{ display: "block" }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content bg-dark text-light border border-danger">

            <div className="modal-header border-danger">
              <h5 className="modal-title text-success">{title}</h5>
              <button
                type="button"
                className="btn-close btn-close-white"
                onClick={onClose}
              ></button>
            </div>

            <div className="modal-body text-center">
              <p>{message}</p>
            </div>

            <div className="modal-footer border-0 justify-content-center">
              <button
                className="btn btn-outline-light me-2"
                onClick={onClose}
              >
                Close
              </button>

              {onConfirm && (
                <button className="btn btn-red" onClick={onConfirm}>
                  {confirmText}
                </button>
              )}
            </div>

          </div>
        </div>
      </div>

      <div className="modal-backdrop fade show"></div>
    </>
  );
}

export default CustomModal;
