import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    const {
      name,
      email,
      mobile,
      password,
      subject,
      branch,
      semester,
    } = await req.json();

    if (!name || !email || !subject || !branch || !semester) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Name, email, subject, branch and semester are required",
        },
        { status: 400 }
      );
    }

    const teacher = await User.findOne({
      _id: id,
      role: "teacher",
    });

    if (!teacher) {
      return NextResponse.json(
        {
          success: false,
          message: "Teacher not found",
        },
        { status: 404 }
      );
    }

    teacher.name = name.trim();
    teacher.email = email.toLowerCase().trim();
    teacher.mobile = mobile?.trim() || "";
    teacher.subject = subject.trim();
    teacher.branch = branch.trim();
    teacher.semester = semester.trim();

    if (password && password.trim() !== "") {
      if (password.length < 6) {
        return NextResponse.json(
          {
            success: false,
            message: "Password must be at least 6 characters",
          },
          { status: 400 }
        );
      }

      teacher.password = await bcrypt.hash(password, 10);
    }

    await teacher.save();

    return NextResponse.json({
      success: true,
      message: "Teacher updated successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    const teacher = await User.findOne({
      _id: id,
      role: "teacher",
    });

    if (!teacher) {
      return NextResponse.json(
        {
          success: false,
          message: "Teacher not found",
        },
        { status: 404 }
      );
    }

    await User.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Teacher deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: 500 }
    );
  }
}
