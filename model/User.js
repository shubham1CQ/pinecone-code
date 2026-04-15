import mongoose from "mongoose";

const EarlyLifeSchema = new mongoose.Schema(
	{
		birthCity: { type: String },
		hometownCity: { type: String },
		schools: [
			{
				name: { type: String },
				location: { type: String },
				_id: {
					type: String,
					default: () => new mongoose.Types.ObjectId(),
				},
			},
		],
		universities: [
			{
				name: { type: String },
				course: { type: String },
				location: { type: String },
				_id: {
					type: String,
					default: () => new mongoose.Types.ObjectId(),
				},
			},
		],
		earlyLifeTags: [{ type: String }],
		videoId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "VideoUpload",
		},
		earlyLifeSummary: { type: String },
		hasSubmittedForm: { type: Boolean, default: false },
		isSubmittedForReview: { type: Boolean, default: false },
	},
	{ _id: false }
);

const ProfessionalLifeSchema = new mongoose.Schema(
	{
		firstJob: {
			companyName: { type: String },
			roles: [{ type: String }],
			_id: {
				type: String,
				default: () => new mongoose.Types.ObjectId(),
			},
		},
		subsequentJobs: [
			{
				_id: {
					type: String,
					default: () => new mongoose.Types.ObjectId(),
				},
				companyName: { type: String },
				roles: [{ type: String }],
			},
		],
		professionalLifeTags: [{ type: String }],
		videoId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "VideoUpload",
		},
		professionalLifeSummary: { type: String },
		hasSubmittedForm: { type: Boolean, default: false },
		isSubmittedForReview: { type: Boolean, default: false },
	},
	{ _id: false }
);

const CurrentLifeSchema = new mongoose.Schema(
	{
		currentLifeSummary: { type: String },
		currentCities: [{ type: String }],
		currentOrganizations: [
			{
				name: { type: String },
				role: { type: String },
				_id: {
					type: String,
					default: () => new mongoose.Types.ObjectId(),
				},
			},
		],
		frequentTravelCities: [{ type: String }],
		currentLifeTags: [{ type: String }],
		videoId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "VideoUpload",
		},
		hasSubmittedForm: { type: Boolean, default: false },
		isSubmittedForReview: { type: Boolean, default: false },
	},
	{ _id: false }
);

const BasicDetailsSchema = new mongoose.Schema(
	{
		firstName: {
			type: String,
			required: true,
		},
		middleName: {
			type: String,
		},
		secondName: {
			type: String,
			required: true,
		},

		mobile: {
			type: String,
			required: true,
		},
		countryCode: {
			type: String,
		},
		backupPhone: {
			type: String,
		},

		// General Profile Details
		image: { type: String },
		imageVariants: {
			blurry: { type: String },
			thumb: { type: String },
			small: { type: String },
			medium: { type: String },
			original: { type: String },
		},
		imageBackUp: { type: String },

		address: { type: String },
		pincode: { type: String },
		city: { type: String },

		introduction: { type: String },
		quote: { type: String },
		joy: { type: String },

		currentOrganization: { type: String },
		currentRole: { type: String, trim: true },
		currentOrgWebsite: { type: String, trim: true },

		contentLinks: [
			{
				link: { type: String, required: true, trim: true },
				description: { type: String },
				_id: {
					type: String,
					default: () => new mongoose.Types.ObjectId(),
				},
			},
		],
		otherSocialHandles: [
			{
				link: { type: String, trim: true },
				_id: {
					type: String,
					default: () => new mongoose.Types.ObjectId(),
				},
			},
		],
		twitter: { type: String },
		instagram: { type: String },
		linkedIn: { type: String },
	},

	{ _id: false }
);

const emailHistorySchema = new mongoose.Schema({
	email: {
		type: String,
		required: true,
	},
	updatedBy: {
		type: mongoose.Schema.Types.ObjectId,
		ref: "User",
		required: true,
	},
	updatedAt: {
		type: Date,
		default: Date.now,
	},
});

const roleHistorySchema = new mongoose.Schema({
	role: {
		type: Number,
		required: true,
	},
	updatedBy: {
		type: mongoose.Schema.Types.ObjectId,
		ref: "User",
		required: true,
	},
	updatedAt: {
		type: Date,
		default: Date.now,
	},
});

const userSchema = new mongoose.Schema(
	{
		email: {
			type: String,
			required: true,
		},
		password: {
			type: String,
			required: true,
			select: false,
		},
		emailHistory: {
			type: [emailHistorySchema],
			default: [],
		},
		userName: {
			type: String,
			required: true,
			unique: true,
			index: true,
		},
		userNameHistory: {
			type: [String],
			default: [],
		},
		role: {
			type: Number,
			required: true,
		},
		roleHistory: {
			type: [roleHistorySchema],
			default: [],
		},
		isCompletedBasicDetails: {
			type: Boolean,
			default: false,
		},
		isSubmittedForReview: {
			type: Boolean,
			default: false,
		},
		profileStatus: {
			type: String,
			enum: [
				"onboarding",
				"pending",
				"approved",
				"re-approved",
				"changes_requested",
				"profile_in_progress",
			],
			default: "onboarding",
		},
		referer: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
		},
		curator: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
		},
		resetPasswordToken: {
			type: String,
		},
		resetPasswordExpires: {
			type: Date,
		},
		displayStatus: {
			type: Boolean,
			default: true,
		},

		basicDetails: { type: BasicDetailsSchema, required: false },
		updatedBasicDetails: { type: BasicDetailsSchema, required: false },

		earlyLifeData: { type: EarlyLifeSchema, required: false },
		updatedEarlyLifeData: { type: EarlyLifeSchema, required: false },

		professionalLifeData: { type: ProfessionalLifeSchema, required: false },
		updatedProfessionalLifeData: {
			type: ProfessionalLifeSchema,
			required: false,
		},

		currentLifeData: { type: CurrentLifeSchema, required: false },
		updatedCurrentLifeData: { type: CurrentLifeSchema, required: false },

		updatedBy: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: "User",
			},
		],
		approvedBy: [
			{
				user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
				date: { type: Date, default: Date.now },
			},
		],
		isFirstLogin: {
			type: Boolean,
			default: true,
		},
		isProfileDisabled: {
			type: Boolean,
			default: false,
		},
		isSetPassword: {
			type: Boolean,
			default: false,
		},
		feedbacks: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: "Feedback",
			},
		],
		isProfileCompleted: { type: Boolean, default: false },
		isMadeChanges: { type: Boolean, default: false }, // When user profile is not completed and user made any changes in profile
		profileModalLastClosedAt: { type: Date, default: null },
		lastActiveTime: { type: Date, default: null },
		hasSeenBasicDetailsCelebration: { type: Boolean, default: false },
		hasSeenEarlyLifeVideoCelebration: { type: Boolean, default: false },
		hasSeenProfessionalLifeVideoCelebration: {
			type: Boolean,
			default: false,
		},
		hasSeenCurrentLifeVideoCelebration: { type: Boolean, default: false },
		bulkUploadId: {
			type: String,
			default: null,
		},

		profileVisibility: {
			type: String,
			enum: ["public_profile", "test_profile", "rest_profile"],
			required: true,
		},

		deleteMeta: {
			deletedAt: { type: Date, default: null },
			deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
		},
	},
	{
		timestamps: true,
	}
);

userSchema.index({ resetPasswordToken: 1, resetPasswordExpires: 1 });

userSchema.index({ email: 1 }, { unique: true, sparse: true });
userSchema.index({ profileVisibility: 1, lastActiveTime: 1 });
userSchema.index({ profileVisibility: 1, createdAt: 1 });

const User = mongoose.model("User", userSchema);
export default User;
