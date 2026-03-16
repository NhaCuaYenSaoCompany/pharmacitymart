import { NextRequest, NextResponse } from "next/server";

export interface ContactFormData {
  name: string;
  whatsappPhone: string;
  countryCode: string;
  notes: string;
  submittedAt: string;
}

// In a real application, you would save this to a database
// For now, we'll just log it and return success
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, whatsappPhone, countryCode, notes } = body;

    // Validate required fields
    if (!name || !whatsappPhone) {
      return NextResponse.json(
        { error: "Name and WhatsApp phone are required" },
        { status: 400 }
      );
    }

    // Create contact form data
    const contactData: ContactFormData = {
      name: name.trim(),
      whatsappPhone: whatsappPhone.trim(),
      countryCode: countryCode || "+60",
      notes: notes?.trim() || "",
      submittedAt: new Date().toISOString(),
    };

    // Log the data (in production, save to database)
    console.log("Contact Form Submission:", contactData);

    // TODO: Save to database
    // Example with a database:
    // await db.contactForms.create({ data: contactData });

    // TODO: Send notification email to admin
    // Example with email service:
    // await sendNotificationEmail(contactData);

    // Return success response
    return NextResponse.json(
      { 
        message: "Contact form submitted successfully",
        success: true 
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Contact form submission error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}