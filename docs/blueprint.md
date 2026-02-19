# **App Name**: SmartEstimate

## Core Features:

- Secure User Authentication: Enable user registration and login using Firebase Auth to manage personal construction estimates securely.
- Estimate Dashboard: Provide a clean overview of all saved construction estimates, displaying status, total value, and quick access to editing.
- AI-Powered Intelligent Import: Upload PDF, Excel, or ATH files; a generative AI tool analyzes them to extract and format key estimate details (Lp, Basis, Description, Unit, Quantity, Unit Price, Value) into an editable table.
- Dynamic Estimate Editor: An interactive table interface where users can directly edit, add, or remove estimate line items, with real-time calculation updates.
- Line Item Visual Attachments: Add photos to individual estimate items, with images saved in Firebase Storage and displayed as small thumbnails directly within the editor. Data structure in Firestore includes an array of image URLs per item.
- Custom Company Branding: Allow users to upload their company logo, which will be stored and used to personalize all generated PDF estimate reports.
- Professional PDF Export: Generate comprehensive and print-ready PDF estimate reports, including the full itemized table, embedded images, and a financial summary (R+M+S+Profit).

## Style Guidelines:

- A dark color scheme evokes professionalism and reduces eye strain for long work sessions. Primary elements, like interactive buttons and highlights, are represented by a bright and trustworthy blue (#3D91FF), standing out against the deep, desaturated background.
- The background color is a very dark, slightly desaturated blue (#161C20), creating a serene and modern canvas for content.
- An energetic accent color, a vibrant aqua (#5CF4F4), is used for calls to action, important notifications, and to draw attention to critical information, offering strong contrast.
- Body and headline font: 'Inter' (sans-serif), chosen for its modern, highly readable, and neutral appearance, perfect for a data-intensive application.
- Utilize 'Lucide Icons' for a consistent, modern, and vector-based icon set, enhancing usability and visual clarity.
- Clean and modern layout principles are applied, emphasizing ample negative space, clear data hierarchy, and intuitive navigation, supporting both light and dark modes gracefully.
- Subtle and purposeful animations and transitions will be used to provide visual feedback for user actions, such as saving data or filtering lists, without being distracting.
- Logo and branding elements should incorporate a dynamic, swooping arc design similar to the provided image, suggesting forward movement and comprehensive solutions. The arc should use a gradient transitioning from gold to a brighter yellow, conveying innovation and value.