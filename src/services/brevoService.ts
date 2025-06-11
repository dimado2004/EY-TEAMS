interface SendEmailParams {
  to: string;
  teamName: string;
  inviterName: string;
  role: string;
  message?: string;
  invitationLink: string;
}

const BREVO_API_KEY = import.meta.env.VITE_BREVO_API_KEY;
const TEMPLATE_ID = 1; // Votre ID de template

// Fonction pour formater le nom
const formatName = (email: string): string => {
  const namePart = email.split('@')[0];
  // Enlever les points et diviser en mots
  const words = namePart.split('.');
  // Mettre en majuscule la première lettre de chaque mot et les joindre avec des espaces
  return words.map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
};

export const sendInvitationEmail = async (params: SendEmailParams): Promise<Response> => {
  try {
    console.log('Sending invitation email with params:', params);

    const formattedName = formatName(params.to);

    const requestBody = {
      sender: {
        name: "Eyone Medical",
        email: "maurice.varore@eyone.net"
      },
      templateId: TEMPLATE_ID,
      to: [{
        email: params.to,
        name: formattedName
      }],
      // TOUTES VOS VARIABLES DE TEMPLATE DOIVENT ÊTRE DANS L'OBJET 'params' (ou 'attributes')
      params: { // <--- C'EST LA CLÉ !
        PRENOM: formattedName,
        TEAM_NAME: params.teamName,
        INVITER_NAME: params.inviterName,
        ROLE: params.role,
        MESSAGE: params.message || '', // Assurez-vous que cette balise existe si vous l'utilisez
        INVITATION_LINK: params.invitationLink,
        EXPIRATION_DAYS: '7' // Si c'est une variable de template, incluez-la ici
      }
    };

    console.log('Request body being sent to Brevo:', JSON.stringify(requestBody, null, 2));

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });

    console.log('Response status from Brevo:', response.status);

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Brevo API error details:', errorData);
      throw new Error(errorData.message || 'Failed to send invitation email');
    }

    const responseData = await response.json();
    console.log('Success response from Brevo:', responseData);

    return response;
  } catch (error) {
    console.error('Error sending invitation email:', error);
    throw error;
  }
}; 