const GetProfileOverviewQuery = require(
  '../../application/queries/get-profile-overview/GetProfileOverviewQuery'
);

const UpdateProfileCommand = require(
  '../../application/commands/update-profile/UpdateProfileCommand'
);

const {
  presentProfileOverview
} = require(
  './profile.presenter'
);

class ProfileController {
  constructor(
    commandBus,
    queryBus
  ) {
    if (!commandBus) {
      throw new TypeError(
        'ProfileController yêu cầu commandBus.'
      );
    }

    if (!queryBus) {
      throw new TypeError(
        'ProfileController yêu cầu queryBus.'
      );
    }

    this.commandBus =
      commandBus;

    this.queryBus =
      queryBus;

    this.getProfile =
      this.getProfile.bind(this);

    this.updateProfile =
      this.updateProfile.bind(this);
  }

  async getProfile(
    request,
    response,
    next
  ) {
    try {
      const query =
        new GetProfileOverviewQuery({
          userId:
            request.user.id
        });

      const result =
        await this.queryBus.execute(
          query
        );

      return response
        .status(200)
        .json({
          success: true,

          data:
            presentProfileOverview(
              result
            )
        });
    }
    catch (error) {
      return next(error);
    }
  }

  async updateProfile(
    request,
    response,
    next
  ) {
    try {
      const command =
        new UpdateProfileCommand({
          userId:
            request.user.id,

          ...request.body
        });

      const result =
        await this.commandBus.execute(
          command
        );

      return response
        .status(200)
        .json({
          success: true,

          data:
            presentProfileOverview(
              result
            )
        });
    }
    catch (error) {
      return next(error);
    }
  }
}

module.exports =
  ProfileController;