/**
 * Google Picker API Integration Helper
 */

declare global {
  const gapi: any;
  const google: any;
}

export const googlePickerService = {
  /**
   * Initializes and opens the Google Picker modal
   */
  openPicker(accessToken: string, onFilePicked: (file: any) => void, onError: (err: any) => void) {
    try {
      if (typeof gapi === 'undefined') {
        throw new Error('Google API client is not loaded yet. Please wait a moment and try again.');
      }

      gapi.load('picker', {
        callback: () => {
          try {
            // Determine the origin of the iframe/window for secure messaging
            const pickerOrigin =
              window.location.ancestorOrigins &&
              window.location.ancestorOrigins.length > 0
                ? window.location.ancestorOrigins[
                    window.location.ancestorOrigins.length - 1
                  ]
                : window.location.origin;

            // Build the standard Drive documents view
            const view = new google.picker.ViewId(google.picker.ViewId.DOCS);
            
            // Build the Picker
            const picker = new google.picker.PickerBuilder()
              .addView(view)
              .setOAuthToken(accessToken)
              .setCallback((data: any) => {
                if (data.action === google.picker.Action.PICKED) {
                  const file = data.docs[0];
                  onFilePicked(file);
                }
              })
              .setOrigin(pickerOrigin)
              .build();

            picker.setVisible(true);
          } catch (pickerErr: any) {
            console.error('Error building Google Picker:', pickerErr);
            onError(pickerErr);
          }
        }
      });
    } catch (err: any) {
      console.error('Failed to trigger Google Picker:', err);
      onError(err);
    }
  }
};
